#!/bin/bash
# Cloud/Linux setup. Run from the folder that holds the repository checkout. Saved as the
# setup script of the "ai-content-studio" cloud environment. Windows: see docs/tools.md.
# AI Content Studio tools: ffmpeg 7+, yt-dlp, whisper.cpp + model, Python, app dependencies.
set -e
python3 -m venv /opt/studio-tools
/opt/studio-tools/bin/pip install -q --upgrade yt-dlp imageio-ffmpeg
FF="$(/opt/studio-tools/bin/python -c 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())')"
ln -sf "$FF" /usr/local/bin/ffmpeg
ln -sf /opt/studio-tools/bin/yt-dlp /usr/local/bin/yt-dlp
if [ ! -x /opt/whisper.cpp/build/bin/whisper-cli ]; then
  rm -rf /opt/whisper.cpp
  git clone -q --depth 1 --branch v1.9.6 https://github.com/ggml-org/whisper.cpp /opt/whisper.cpp
  cmake -S /opt/whisper.cpp -B /opt/whisper.cpp/build -DCMAKE_BUILD_TYPE=Release -DWHISPER_BUILD_TESTS=OFF -DBUILD_SHARED_LIBS=OFF > /dev/null
  cmake --build /opt/whisper.cpp/build -j"$(nproc)" --target whisper-cli > /dev/null
fi
ln -sf /opt/whisper.cpp/build/bin/whisper-cli /usr/local/bin/whisper-cli
MODELS="$HOME/.cache/hyperframes/whisper/models"
mkdir -p "$MODELS"
if [ ! -s "$MODELS/ggml-small.bin" ]; then
  curl -sSL --fail -o "$MODELS/ggml-small.bin.part" https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin
  mv "$MODELS/ggml-small.bin.part" "$MODELS/ggml-small.bin"
fi
for d in AI_reels_editor ai_reels_editor ai-content-studio; do
  if [ -d "$d/apps/content-editor" ]; then npm --prefix "$d/apps/content-editor" ci --no-audit --no-fund > /dev/null; fi
  if [ -d "$d/apps/news-carousel" ]; then npm --prefix "$d/apps/news-carousel" ci --no-audit --no-fund > /dev/null; fi
done
