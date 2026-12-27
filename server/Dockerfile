FROM node:22-bookworm-slim

# Git to clone repos, Python to run Semgrep
RUN apt-get update \
 && apt-get install -y --no-install-recommends git python3 python3-venv ca-certificates \
 && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/venv \
 && /opt/venv/bin/pip install --no-cache-dir semgrep
ENV PATH="/opt/venv/bin:$PATH"

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

# run as a normal user, not root
USER node

EXPOSE 5000
CMD ["node", "server.js"]