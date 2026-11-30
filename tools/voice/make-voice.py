# Math mode M9: makes the voice clips that read Kindergarten questions and introductions aloud (src/assets/voice/).
# Voice chosen by the owner on 30 Nov 2026: Kokoro-82M (Apache 2.0), voice "af_heart", speed 0.9. The clips are made
# once, here, and only the MP3 files go into the game (offline, no speech engine in the game).
#
#   python3 -m venv venv && venv/bin/pip install kokoro-onnx soundfile
#   (model files kokoro-v1.0.onnx and voices-v1.0.bin: github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0)
#   venv/bin/python tools/voice/make-voice.py <folder with the model files> [list.json]
#
# Every clip's text is read from the chapter files (the question of each "say", the introduction of each chapter's
# "say"), so a clip always says exactly the approved words. The generators' questions come from a list written by the
# test: VOICE_LIST=list.json npx vitest run test/math-gk.test.ts (say → text). Clips already made are kept. Needs ffmpeg.
import json, glob, os, re, subprocess, sys, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
models = sys.argv[1]
out = os.path.join(root, "src", "assets", "voice")
k = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))

clips = {}
for path in sorted(glob.glob(os.path.join(root, "data", "math", "*", "*.json"))):
    ch = json.load(open(path, encoding="utf-8"))
    for s in ch["sets"]:
        for q in s["questions"]:
            if q.get("say"):
                clips[q["say"]] = q["question"]
# the generators' questions (their sentences are the approved set 1 texts, only the colour changes)
for c in ["red", "yellow", "green"]:
    clips.setdefault(f"q-{c}-lanterns", f"How many {c} lanterns are there?")
if len(sys.argv) > 2:
    clips.update(json.load(open(sys.argv[2], encoding="utf-8")))

for name, text in sorted(clips.items()):
    if os.path.exists(os.path.join(out, name + ".mp3")) and "--all" not in sys.argv:
        continue
    # a blank is read as "what number" ("One more than what number is 7."), + and = as words
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text).replace("\n", " ").replace("___", "what number").replace(" + ", " plus ").replace(" − ", " minus ").replace(" = ", " equals ")
    samples, rate = k.create(text, voice="af_heart", speed=0.9, lang="en-us")
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "clip.wav")
        sf.write(wav, samples, rate)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af",
                        "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-16", "-ar", "16000", "-ac", "1",
                        "-b:a", "20k", os.path.join(out, name + ".mp3")], check=True)
    print(name, "-", text)
