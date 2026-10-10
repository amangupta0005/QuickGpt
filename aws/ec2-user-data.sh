#!/bin/bash
# ==============================================================================
# AWS EC2 User-Data / Bootstrap Configuration Script
# Target: Ubuntu 22.04 / 24.04 LTS (t3.micro / t2.micro)
# Description: Automates EC2 setup, Docker, Docker Compose, Nginx SSL & Swap
# ==============================================================================

set -e

# 1. Update system packages
echo "Updating packages..."
sudo apt-get update -y && sudo apt-get upgrade -y

# 2. Configure 2GB Swap Memory (Crucial for 1GB RAM t3.micro free tier)
if [ ! -f /swapfile ]; then
    echo "Configuring 2GB Swap..."
    sudo fallocate -l 2G /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

# 3. Install Docker & Docker Compose
echo "Installing Docker..."
sudo apt-get install -y ca-certificates curl gnupg lsb-release
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin git certbot

# Add ubuntu user to docker group
sudo usermod -aG docker ubuntu

# 4. Clone / Deploy QuickGPT Repository
cd /home/ubuntu
if [ ! -d "QuickGpt" ]; then
    echo "Cloning QuickGPT..."
    git clone https://github.com/aman-coder-005/QuickGpt.git
fi

cd /home/ubuntu/QuickGpt

# 5. Start Containerized Stack
echo "Starting Docker Compose services..."
sudo docker compose up -d --build

echo "AWS EC2 Bootstrap Complete!"
