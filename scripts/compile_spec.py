#!/usr/bin/env python3
"""
Compiler script: stickman-video-spec-v1 -> executable project.json
Takes a Gem specification JSON, synthesizes TTS, aligns timestamps,
builds anti-collision shot layers, and writes a valid project.json.
"""

import sys
import os
import json
import subprocess
import shutil
import asset_library

def split_caption_cue(start, end, text, max_len=50):
    if len(text) <= max_len:
        return [{"start": start, "end": end, "text": text}]
    
    words = text.split()
    total_chars = max(1, len(text))
    duration = end - start
    
    chunks = []
    current_chunk = []
    current_len = 0
    
    for w in words:
        if current_len + len(w) + (1 if current_chunk else 0) > max_len and current_chunk:
            chunks.append(" ".join(current_chunk))
            current_chunk = [w]
            current_len = len(w)
        else:
            current_chunk.append(w)
            current_len += len(w) + (1 if len(current_chunk) > 1 else 0)
    if current_chunk:
        chunks.append(" ".join(current_chunk))
        
    res = []
    cur_t = start
    for idx, chunk in enumerate(chunks):
        c_dur = duration * (len(chunk) / total_chars)
        c_end = round(cur_t + c_dur, 2) if idx < len(chunks) - 1 else end
        res.append({"start": round(cur_t, 2), "end": round(c_end, 2), "text": chunk})
        cur_t = c_end
    return res

def generate_motion_keys(motion_type, base_x, base_y, span):
    step = 2.0
    num_steps = max(3, int(span / step) + 1)
    actual_step = span / (num_steps - 1)
    
    keys = []
    prev_t = -1.0
    for idx in range(num_steps):
        t = round(idx * actual_step, 2)
        if idx == num_steps - 1:
            t = round(span - 0.05, 2)
        if t <= prev_t:
            t = round(prev_t + 0.1, 2)
        prev_t = t
        
        if motion_type == 'float_up':
            dy = -14 if idx % 2 == 1 else 6
            da = 0.05 if idx % 2 == 1 else -0.05
            keys.append({"t": t, "y": base_y + dy, "angle": da})
        elif motion_type == 'drop_down':
            if idx == 0:
                keys.append({"t": 0, "y": base_y - 90, "angle": -0.12})
            elif idx == 1:
                keys.append({"t": t, "y": base_y, "angle": 0.04})
            else:
                dy = 5 if idx % 2 == 1 else -3
                keys.append({"t": t, "y": base_y + dy, "angle": 0.02})
        elif motion_type == 'draw_progress':
            prog = min(1.0, idx / (num_steps - 1))
            keys.append({"t": t, "progress": round(prog, 2), "x": base_x + (idx * 4)})
        elif motion_type == 'pulse_warning':
            dy = -8 if idx % 2 == 1 else 6
            da = -0.06 if idx % 2 == 1 else 0.06
            keys.append({"t": t, "y": base_y + dy, "angle": da})
        else: # accumulate_notes, flip_time, etc.
            dy = 6 if idx % 2 == 1 else -6
            da = 0.04 if idx % 2 == 1 else -0.04
            keys.append({"t": t, "y": base_y + dy, "angle": da})
    return keys

def compile_spec(spec_path, output_dir):
    with open(spec_path, 'r', encoding='utf-8') as f:
        spec = json.load(f)
    
    os.makedirs(output_dir, exist_ok=True)
    audio_dir = os.path.join(output_dir, 'audio')
    os.makedirs(audio_dir, exist_ok=True)
    
    # 1. Extract and write full narration text
    scenes = spec.get('scenes', [])
    full_text_path = os.path.join(audio_dir, 'narration_script.txt')
    with open(full_text_path, 'w', encoding='utf-8') as f:
        for s in scenes:
            f.write(s['narration'].strip() + "\n\n")
    
    # 2. Synthesize audio with edge-tts
    voice_cfg = spec.get('meta', {}).get('voice', {})
    lang = str(voice_cfg.get('language', 'en')).lower()
    gender = str(voice_cfg.get('gender', 'male')).lower()
    if voice_cfg.get('name'):
        voice_name = voice_cfg['name']
    elif lang.startswith('hi'):
        voice_name = "hi-IN-SwaraNeural" if gender == 'female' else "hi-IN-MadhurNeural"
    else:
        voice_name = "en-US-JennyNeural" if gender == 'female' else "en-US-ChristopherNeural"
        
    mp3_path = os.path.join(audio_dir, 'narration.mp3')
    vtt_path = os.path.join(audio_dir, 'subtitles.vtt')
    wav_path = os.path.join(output_dir, 'narration.wav')
    
    ffmpeg_bin = '/opt/homebrew/bin/ffmpeg' if os.path.exists('/opt/homebrew/bin/ffmpeg') else 'ffmpeg'
    ffprobe_bin = '/opt/homebrew/bin/ffprobe' if os.path.exists('/opt/homebrew/bin/ffprobe') else 'ffprobe'

    if not (os.path.exists(wav_path) and os.path.exists(vtt_path)):
        print(f"Synthesizing voiceover with {voice_name}...")
        subprocess.run([
            'python3', '-m', 'edge_tts',
            '--voice', voice_name,
            '--file', full_text_path,
            '--write-media', mp3_path,
            '--write-subtitles', vtt_path
        ], check=True)
        
        subprocess.run([
            ffmpeg_bin, '-y', '-i', mp3_path, '-ar', '24000', wav_path
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        print("Using existing synthesized audio and subtitles...")
    
    # 3. Get audio duration
    probe = subprocess.run([
        ffprobe_bin, '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1', wav_path
    ], capture_output=True, text=True, check=True)
    audio_dur = float(probe.stdout.strip())
    
    lead = 0.15
    tail = 0.35
    total_dur = lead + audio_dur + tail
    
    # 4. Copy ambient audio if not present
    room_amb = os.path.join(audio_dir, 'room_ambience.ogg')
    if not os.path.exists(room_amb):
        src_amb = '/Users/gyaneshvar/learning/stickman/.agents/skills/directing-stickman-videos/assets/b-audio-library/audio/rubberduck-general-100-2/sfx100v2_loop_ambient_01.ogg'
        if os.path.exists(src_amb):
            shutil.copyfile(src_amb, room_amb)
            
    # 5. Build captions from VTT
    with open(vtt_path, 'r', encoding='utf-8') as f:
        vtt_content = f.read()
        
    raw_captions = []
    blocks = vtt_content.strip().split('\n\n')
    for b in blocks:
        lines = [l.strip() for l in b.split('\n') if l.strip()]
        if len(lines) >= 3 and '-->' in lines[1]:
            ts = lines[1].split('-->')
            def parse_t(t_s):
                p = t_s.replace(',', '.').strip().split(':')
                return int(p[0])*3600 + int(p[1])*60 + float(p[2]) if len(p)==3 else int(p[0])*60 + float(p[1])
            s_t = round(parse_t(ts[0]) + lead, 2)
            e_t = round(parse_t(ts[1]) + lead, 2)
            c_txt = " ".join(lines[2:])
            raw_captions.append({"start": s_t, "end": e_t, "text": c_txt})
            
    # Split any long captions (>50 chars) to prevent multi-line wrap
    captions = []
    for c in raw_captions:
        sub_cues = split_caption_cue(c['start'], c['end'], c['text'], max_len=50)
        captions.extend(sub_cues)

    # Ensure monotonic caption timestamps
    for i in range(1, len(captions)):
        if captions[i]['start'] < captions[i-1]['end']:
            captions[i]['start'] = round(captions[i-1]['end'] + 0.01, 2)
        if captions[i]['end'] <= captions[i]['start']:
            captions[i]['end'] = round(captions[i]['start'] + 0.5, 2)
            
    # Map scenes proportionally across total duration
    num_scenes = len(scenes)
    shot_dur = total_dur / num_scenes
    shots = []
    sfx = []
    
    cur_start = 0.0
    for i, sc in enumerate(scenes):
        s_start = cur_start
        s_end = round((i + 1) * shot_dur, 3) if i < num_scenes - 1 else total_dur
        cur_start = s_end
        l_info = sc['layout']
        span = s_end - s_start
        hl = l_info['headline']
        hl_x = hl.get('x', 90)
        hl_y = hl.get('y', 75)
        hl_w = hl.get('max_width', 580)
        hl_size = hl.get('size', 46)

        # Estimate wrapped lines for primary headline to prevent overlap with secondary
        avg_char_w = hl_size * 0.48
        max_chars_per_line = max(10, int(hl_w / avg_char_w))
        p_words = hl['primary'].split()
        p_lines, cur_l = 1, 0
        for pw in p_words:
            if cur_l + len(pw) + (1 if cur_l > 0 else 0) > max_chars_per_line and cur_l > 0:
                p_lines += 1
                cur_l = len(pw)
            else:
                cur_l += len(pw) + (1 if cur_l > 0 else 0)
        primary_h = p_lines * int(hl_size * 1.25)

        layers = []
        # Optional soft pastel backdrop card behind props
        palettes = [
            ('#FEE2E2', '#F87171'),  # Coral
            ('#DBEAFE', '#60A5FA'),  # Sky Blue
            ('#D1FAE5', '#34D399'),  # Mint Green
            ('#FEF3C7', '#FBBF24'),  # Sunny Gold
            ('#EDE9FE', '#A78BFA'),  # Lavender
        ]
        bg_fill, bg_border = palettes[i % len(palettes)]
        if l_info.get('backdrop_color'):
            bg_fill = l_info['backdrop_color']
        art_dir = os.path.join(output_dir, 'art')
        os.makedirs(art_dir, exist_ok=True)
        art_gen = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_generator.mjs')
        backdrop_file = os.path.join(art_dir, f'backdrop_{i}.png')
        subprocess.run(['node', art_gen, 'backdrop', f'scene_{i}', backdrop_file, bg_fill, bg_border], check=True)
        layers.append({
            "type": "image",
            "path": f"art/backdrop_{i}.png",
            "x": 75,
            "y": 270,
            "w": 600
        })

        # Headline
        layers.append({
            "type": "text",
            "text": hl['primary'],
            "x": hl_x,
            "y": hl_y,
            "w": hl_w,
            "size": hl_size,
            "bold": True,
            "color": hl.get('primary_color', '#1E2229')
        })
        if hl.get('secondary'):
            layers.append({
                "type": "text",
                "text": hl['secondary'],
                "x": hl_x,
                "y": hl_y + primary_h + 6,
                "w": hl_w,
                "size": 34,
                "bold": True,
                "color": hl.get('secondary_color', '#EC4338')
            })
            
        # Expressive Stickman (searches asset library first, then generates if needed)
        sm = l_info['stickman']
        emotion = str(sm.get('emotion', sm.get('pose', 'curious')))
        pose_file = os.path.join(art_dir, f'pose_{emotion}.png')
        if not os.path.exists(pose_file):
            pose_hits = asset_library.search_assets(emotion, kind="pose")
            if pose_hits:
                shutil.copyfile(pose_hits[0][2], pose_file)
            else:
                subprocess.run(['node', art_gen, 'pose', emotion, pose_file], check=True)
        layers.append({
            "id": f"stickman_{i}",
            "type": "image",
            "path": f"art/pose_{emotion}.png",
            "x": sm.get('x', 740),
            "y": sm.get('y', 45),
            "w": sm.get('w', 440),
            "motion": {"role": "actor", "reason": f"Expressive {emotion} reaction matching narration"},
            "keys": generate_motion_keys('float_up', sm.get('x', 740), sm.get('y', 45), span)
        })
        
        # Props (Search asset-library first -> reuse if found -> else create & save to library)
        for p in l_info.get('props', []):
            is_shape = p['asset'] in ['arrow', 'underline', 'line']
            asset_path = p['asset']
            if not is_shape and not str(asset_path).startswith('@b1/') and not os.path.exists(os.path.join(output_dir, str(asset_path))):
                prop_file = os.path.join(art_dir, f"prop_{p['id']}.png")
                hits = asset_library.search_assets(str(asset_path), kind="prop")
                if hits and hits[0][1] >= 10:
                    shutil.copyfile(hits[0][2], prop_file)
                elif p.get('svg'):
                    tags = p.get('tags', str(p.get('reason', '')).split())
                    saved_png = asset_library.add_svg_asset(str(asset_path), p['svg'], tags=tags, kind="prop")
                    shutil.copyfile(saved_png, prop_file)
                elif hits:
                    shutil.copyfile(hits[0][2], prop_file)
                else:
                    subprocess.run(['node', art_gen, 'prop', str(asset_path), prop_file], check=True)
                asset_path = f"art/prop_{p['id']}.png"
            p_layer = {
                "id": p['id'],
                "type": p['asset'] if is_shape else "image",
                "x": p['x'],
                "y": p['y'],
                "w": p['w'],
                "motion": {"role": "information" if is_shape else "prop", "reason": p['reason']},
                "keys": generate_motion_keys(p.get('motion_type', 'float_up'), p['x'], p['y'], span)
            }
            if p['asset'] == 'line':
                p_layer["points"] = [[0, 0], [p['w'], 0]]
            if not is_shape:
                p_layer["path"] = asset_path
            layers.append(p_layer)
            
        shots.append({
            "start": s_start,
            "end": s_end,
            "layers": layers
        })
        
        # SFX
        for sfx_item in sc.get('sfx', []):
            sfx.append({
                "time": round(s_start + 0.3, 2),
                "kind": sfx_item.get('kind', 'pop'),
                "gain": sfx_item.get('gain', 0.05)
            })
            
    project_data = {
        "version": 1,
        "style": spec.get('meta', {}).get('style', 'B1'),
        "width": 1280 if spec.get('meta', {}).get('aspect_ratio') == '16:9' else 720,
        "height": 720 if spec.get('meta', {}).get('aspect_ratio') == '16:9' else 1280,
        "fps": 30,
        "voice": {"path": "narration.wav", "lead": lead, "tail": tail},
        "ambience": [{"path": "audio/room_ambience.ogg", "start": 0, "end": total_dur, "gain": 0.04, "loop": True}],
        "captions": captions,
        "shots": shots,
        "sfx": sfx,
        "reference_review": {"author_id": "gem-compiler", "capability": {"mode": "sample_target", "environment": "macOS-antigravity", "limitations": []}}
    }
    
    proj_out = os.path.join(output_dir, 'project.json')
    with open(proj_out, 'w', encoding='utf-8') as f:
        json.dump(project_data, f, indent=2)
        
    print(f"Successfully compiled {spec_path} -> {proj_out} (Duration: {total_dur:.2f}s, Scenes: {num_scenes})")

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: compile_spec.py <spec.json> <output_project_dir>")
        sys.exit(1)
    compile_spec(sys.argv[1], sys.argv[2])
