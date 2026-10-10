terraform {
  required_version = ">= 1.0.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  description = "AWS Region for deployment"
  type        = string
  default     = "eu-north-1"
}

variable "instance_type" {
  description = "EC2 Instance Type"
  type        = string
  default     = "t3.micro"
}

# 1. Security Group: Inbound rules for HTTP (80), HTTPS (443), SSH (22)
resource "aws_security_group" "quickgpt_sg" {
  name        = "quickgpt-security-group"
  description = "Security group allowing SSH, HTTP and HTTPS traffic"

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "quickgpt-sg"
  }
}

# 2. EC2 Instance (Ubuntu 24.04 LTS on t3.micro)
resource "aws_instance" "quickgpt_server" {
  ami           = "ami-0705384c0b33c1817" # Ubuntu 24.04 LTS (eu-north-1)
  instance_type = var.instance_type

  vpc_security_group_ids = [aws_security_group.quickgpt_sg.id]
  key_name               = "quickgpt-key"

  root_block_device {
    volume_size           = 10
    volume_type           = "gp3"
    delete_on_termination = true
  }

  user_data = file("${path.module}/ec2-user-data.sh")

  tags = {
    Name        = "quickgpt-server"
    Environment = "production"
  }
}

# 3. Elastic IP Allocation & Association
resource "aws_eip" "quickgpt_eip" {
  instance = aws_instance.quickgpt_server.id
  domain   = "vpc"

  tags = {
    Name = "quickgpt-elastic-ip"
  }
}

output "public_ip" {
  description = "Public Elastic IP of QuickGPT EC2 Server"
  value       = aws_eip.quickgpt_eip.public_ip
}
