#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
痛风嘌呤分析后端服务器
提供图片上传和AI分析API
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import base64
import io
import json
import time
import random
import requests
from PIL import Image
import logging

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 配置
UPLOAD_FOLDER = 'uploads'
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}

# 确保上传目录存在
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# 嘌呤数据库（包含详细营养信息）
PURINE_DATABASE = {
    # 高嘌呤食物 (>150mg/100g)
    '猪肝': { 
        'purine': 229, 'level': 'high', 'category': '动物内脏',
        'nutrition': {'calories': 129, 'protein': 20.4, 'fat': 4.4, 'carbs': 2.5, 'fiber': 0}
    },
    '鸡肝': { 
        'purine': 293, 'level': 'high', 'category': '动物内脏',
        'nutrition': {'calories': 121, 'protein': 16.6, 'fat': 4.8, 'carbs': 2.8, 'fiber': 0}
    },
    '牛肝': { 
        'purine': 554, 'level': 'high', 'category': '动物内脏',
        'nutrition': {'calories': 135, 'protein': 20.4, 'fat': 3.9, 'carbs': 3.9, 'fiber': 0}
    },
    '沙丁鱼': { 
        'purine': 295, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 208, 'protein': 24.6, 'fat': 11.5, 'carbs': 0, 'fiber': 0}
    },
    '凤尾鱼': { 
        'purine': 321, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 131, 'protein': 20.4, 'fat': 4.8, 'carbs': 0, 'fiber': 0}
    },
    '带鱼': {'purine': 391, 'level': 'high', 'category': '鱼类',
        'nutrition': {'calories': 127, 'protein': 17.7, 'fat': 5.6, 'carbs': 0, 'fiber': 0}
    },
    '螃蟹': { 
        'purine': 147, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 103, 'protein': 17.5, 'fat': 2.6, 'carbs': 0.04, 'fiber': 0}
    },
    '大闸蟹': { 
        'purine': 147, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 103, 'protein': 17.5, 'fat': 2.6, 'carbs': 0.04, 'fiber': 0}
    },
    '皮皮虾': {'purine': 162, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 87, 'protein': 18.3, 'fat': 1.2, 'carbs': 0.9, 'fiber': 0}
    },
    '虾': { 
        'purine': 162, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 87, 'protein': 18.3, 'fat': 1.2, 'carbs': 0.9, 'fiber': 0}
    },
    '对虾': {'purine': 162, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 87, 'protein': 18.3, 'fat': 1.2, 'carbs': 0.9, 'fiber': 0}
    },
    '花蛤': { 
        'purine': 316, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 62, 'protein': 10.9, 'fat': 1.1, 'carbs': 2.8, 'fiber': 0}
    },
    '蛤蜊': {'purine': 316, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 62, 'protein': 10.9, 'fat': 1.1, 'carbs': 2.8, 'fiber': 0}
    },
    '扇贝': {'purine': 120, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 69, 'protein': 12.1, 'fat': 0.6, 'carbs': 2.6, 'fiber': 0}
    },
    '牡蛎': {'purine': 239, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 57, 'protein': 10.9, 'fat': 1.3, 'carbs': 4.7, 'fiber': 0}
    },
    '生蚝': {'purine': 239, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 57, 'protein': 10.9, 'fat': 1.3, 'carbs': 4.7, 'fiber': 0}
    },
    '鲍鱼': {'purine': 112, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 84, 'protein': 12.6, 'fat': 0.8, 'carbs': 6.0, 'fiber': 0}
    },
    '海参': {'purine': 4, 'level': 'low', 'category': '海鲜',
        'nutrition': {'calories': 78, 'protein': 16.5, 'fat': 0.2, 'carbs': 2.5, 'fiber': 0}
    },
    '啤酒': { 
        'purine': 1810, 'level': 'high', 'category': '酒类',
        'nutrition': {'calories': 43, 'protein': 0.5, 'fat': 0, 'carbs': 3.6, 'fiber': 0}
    },
    '浓肉汤': {'purine': 500, 'level': 'high', 'category': '汤类',
        'nutrition': {'calories': 86, 'protein': 14.2, 'fat': 2.6, 'carbs': 0.9, 'fiber': 0}
    },
    
    # 中嘌呤食物 (50-150mg/100g)
    '猪肉': { 
        'purine': 122, 'level': 'medium', 'category': '肉类',
        'nutrition': {'calories': 143, 'protein': 20.3, 'fat': 6.2, 'carbs': 1.5, 'fiber': 0}
    },
    '牛肉': { 
        'purine': 83, 'level': 'medium', 'category': '肉类',
        'nutrition': {'calories': 125, 'protein': 26.3, 'fat': 2.3, 'carbs': 0, 'fiber': 0}
    },
    '羊肉': {'purine': 111, 'level': 'medium', 'category': '肉类',
        'nutrition': {'calories': 203, 'protein': 19.0, 'fat': 14.1, 'carbs': 0, 'fiber': 0}
    },
    '鸡肉': { 
        'purine': 137, 'level': 'medium', 'category': '肉类',
        'nutrition': {'calories': 167, 'protein': 19.3, 'fat': 9.4, 'carbs': 0.2, 'fiber': 0}
    },
    '鸭肉': { 
        'purine': 138, 'level': 'medium', 'category': '肉类',
        'nutrition': {'calories': 240, 'protein': 15.5, 'fat': 19.7, 'carbs': 0, 'fiber': 0}
    },
    '鲤鱼': { 
        'purine': 137, 'level': 'medium', 'category': '鱼类',
        'nutrition': {'calories': 109, 'protein': 17.6, 'fat': 4.1, 'carbs': 0, 'fiber': 0}
    },
    '黄豆': { 
        'purine': 116, 'level': 'medium', 'category': '豆类',
        'nutrition': {'calories': 359, 'protein': 35.0, 'fat': 16.0, 'carbs': 18.6, 'fiber': 15.5}
    },
    '绿豆': {'purine': 75, 'level': 'medium', 'category': '豆类',
        'nutrition': {'calories': 316, 'protein': 21.6, 'fat': 0.8, 'carbs': 62.0, 'fiber': 6.4}
    },
    '菠菜': { 
        'purine': 57, 'level': 'medium', 'category': '蔬菜',
        'nutrition': {'calories': 28, 'protein': 2.6, 'fat': 0.3, 'carbs': 4.5, 'fiber': 1.7}
    },
    '芦笋': {'purine': 62, 'level': 'medium', 'category': '蔬菜',
        'nutrition': {'calories': 25, 'protein': 2.4, 'fat': 0.1, 'carbs': 4.9, 'fiber': 1.9}
    },
    
    # 低嘌呤食物 (<50mg/100g)
    '白菜': { 
        'purine': 12, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 17, 'protein': 1.5, 'fat': 0.1, 'carbs': 3.2, 'fiber': 1.1}
    },
    '萝卜': { 
        'purine': 6, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 21, 'protein': 0.9, 'fat': 0.1, 'carbs': 5.0, 'fiber': 1.6}
    },
    '土豆': { 
        'purine': 7, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 76, 'protein': 2.0, 'fat': 0.2, 'carbs': 17.2, 'fiber': 2.1}
    },
    '番茄': { 
        'purine': 11, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 19, 'protein': 0.9, 'fat': 0.2, 'carbs': 3.9, 'fiber': 1.2}
    },
    '黄瓜': { 
        'purine': 7, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 15, 'protein': 0.7, 'fat': 0.1, 'carbs': 2.9, 'fiber': 0.5}
    },
    '苹果': { 
        'purine': 1, 'level': 'low', 'category': '水果',
        'nutrition': {'calories': 52, 'protein': 0.3, 'fat': 0.2, 'carbs': 13.8, 'fiber': 2.4}
    },
    '香蕉': { 
        'purine': 8, 'level': 'low', 'category': '水果',
        'nutrition': {'calories': 89, 'protein': 1.1, 'fat': 0.3, 'carbs': 22.8, 'fiber': 2.6}
    },
    '橙子': { 
        'purine': 2, 'level': 'low', 'category': '水果',
        'nutrition': {'calories': 47, 'protein': 0.9, 'fat': 0.1, 'carbs': 11.8, 'fiber': 2.4}
    },
    '牛奶': { 
        'purine': 1, 'level': 'low', 'category': '奶制品',
        'nutrition': {'calories': 54, 'protein': 3.0, 'fat': 3.2, 'carbs': 3.4, 'fiber': 0}
    },
    '鸡蛋': { 
        'purine': 4, 'level': 'low', 'category': '蛋类',
        'nutrition': {'calories': 147, 'protein': 13.3, 'fat': 8.8, 'carbs': 2.8, 'fiber': 0}
    },
    '米饭': { 
        'purine': 18, 'level': 'low', 'category': '主食',
        'nutrition': {'calories': 116, 'protein': 2.6, 'fat': 0.3, 'carbs': 25.9, 'fiber': 0.3}
    },
    '面条': {'purine': 17, 'level': 'low', 'category': '主食',
        'nutrition': {'calories': 137, 'protein': 4.5, 'fat': 0.7, 'carbs': 28.1, 'fiber': 1.8}
    },
    '豆腐': {'purine': 68, 'level': 'medium', 'category': '豆制品',
        'nutrition': {'calories': 70, 'protein': 8.1, 'fat': 3.7, 'carbs': 4.2, 'fiber': 0.4}
    },
    '豆腐皮': {'purine': 45, 'level': 'low', 'category': '豆制品',
        'nutrition': {'calories': 409, 'protein': 44.6, 'fat': 17.4, 'carbs': 18.8, 'fiber': 1.0}
    },
    '豆皮': {'purine': 45, 'level': 'low', 'category': '豆制品',
        'nutrition': {'calories': 409, 'protein': 44.6, 'fat': 17.4, 'carbs': 18.8, 'fiber': 1.0}
    },
    '花生': {'purine': 79, 'level': 'medium', 'category': '坚果',
        'nutrition': {'calories': 567, 'protein': 26.2, 'fat': 48.7, 'carbs': 16.1, 'fiber': 8.5}
    },
    '核桃': {'purine': 25, 'level': 'low', 'category': '坚果',
        'nutrition': {'calories': 654, 'protein': 15.2, 'fat': 65.2, 'carbs': 13.7, 'fiber': 6.7}
    },
    
    # 更多蔬菜
    '韭菜': {'purine': 25, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 25, 'protein': 2.4, 'fat': 0.4, 'carbs': 4.6, 'fiber': 1.4}
    },
    '豆角': {'purine': 30, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 30, 'protein': 2.4, 'fat': 0.1, 'carbs': 6.0, 'fiber': 1.5}
    },
    '四季豆': {'purine': 30, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 30, 'protein': 2.4, 'fat': 0.1, 'carbs': 6.0, 'fiber': 1.5}
    },
    '青椒': {'purine': 15, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 22, 'protein': 1.0, 'fat': 0.2, 'carbs': 5.4, 'fiber': 1.4}
    },
    '胡萝卜': {'purine': 8, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 25, 'protein': 1.0, 'fat': 0.2, 'carbs': 6.0, 'fiber': 1.3}
    },
    '冬瓜': {'purine': 6, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 11, 'protein': 0.4, 'fat': 0.2, 'carbs': 2.6, 'fiber': 0.7}
    },
    '丝瓜': {'purine': 12, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 20, 'protein': 1.0, 'fat': 0.1, 'carbs': 4.9, 'fiber': 0.7}
    },
    '茄子': {'purine': 25, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 21, 'protein': 1.1, 'fat': 0.2, 'carbs': 4.9, 'fiber': 1.3}
    },
    '洋葱': {'purine': 13, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 39, 'protein': 1.1, 'fat': 0.1, 'carbs': 9.0, 'fiber': 0.9}
    },
    '大蒜': {'purine': 22, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 126, 'protein': 4.5, 'fat': 0.2, 'carbs': 27.6, 'fiber': 1.1}
    },
    '生姜': {'purine': 27, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 41, 'protein': 1.3, 'fat': 0.3, 'carbs': 9.0, 'fiber': 1.1}
    },
    '葱': {'purine': 17, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 30, 'protein': 1.7, 'fat': 0.3, 'carbs': 6.5, 'fiber': 1.2}
    },
    '葱段': {'purine': 17, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 30, 'protein': 1.7, 'fat': 0.3, 'carbs': 6.5, 'fiber': 1.2}
    },
    '香菜': {'purine': 48, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 31, 'protein': 2.1, 'fat': 0.4, 'carbs': 6.0, 'fiber': 1.2}
    },
    '芹菜': {'purine': 10, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 12, 'protein': 0.8, 'fat': 0.1, 'carbs': 2.6, 'fiber': 1.2}
    },
    '莴笋': {'purine': 16, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 15, 'protein': 1.0, 'fat': 0.1, 'carbs': 3.0, 'fiber': 0.6}
    },
    '包菜': {'purine': 20, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 22, 'protein': 1.3, 'fat': 0.2, 'carbs': 4.6, 'fiber': 1.0}
    },
    '卷心菜': {'purine': 20, 'level': 'low', 'category': '蔬菜',
        'nutrition': {'calories': 22, 'protein': 1.3, 'fat': 0.2, 'carbs': 4.6, 'fiber': 1.0}
    },
    
    # 更多海鲜
    '海蜇': {'purine': 9, 'level': 'low', 'category': '海鲜',
        'nutrition': {'calories': 33, 'protein': 3.7, 'fat': 0.3, 'carbs': 3.8, 'fiber': 0}
    },
    '海带': {'purine': 96, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 12, 'protein': 1.2, 'fat': 0.1, 'carbs': 2.1, 'fiber': 0.5}
    },
    '紫菜': {'purine': 274, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 207, 'protein': 26.7, 'fat': 1.1, 'carbs': 31.2, 'fiber': 21.6}
    },
    '鱿鱼': {'purine': 226, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 75, 'protein': 15.2, 'fat': 0.9, 'carbs': 2.8, 'fiber': 0}
    },
    '章鱼': {'purine': 129, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 135, 'protein': 25.4, 'fat': 1.4, 'carbs': 4.4, 'fiber': 0}
    },
    '海虾': {'purine': 162, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 87, 'protein': 18.3, 'fat': 1.2, 'carbs': 0.9, 'fiber': 0}
    },
    '基围虾': {'purine': 162, 'level': 'high', 'category': '海鲜',
        'nutrition': {'calories': 87, 'protein': 18.3, 'fat': 1.2, 'carbs': 0.9, 'fiber': 0}
    },
    '龙虾': {'purine': 118, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 90, 'protein': 18.8, 'fat': 1.3, 'carbs': 1.3, 'fiber': 0}
    },
    '梭子蟹': {'purine': 147, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 103, 'protein': 17.5, 'fat': 2.6, 'carbs': 0.04, 'fiber': 0}
    },
    '青蟹': {'purine': 147, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 103, 'protein': 17.5, 'fat': 2.6, 'carbs': 0.04, 'fiber': 0}
    },
    '河蟹': {'purine': 147, 'level': 'medium', 'category': '海鲜',
        'nutrition': {'calories': 103, 'protein': 17.5, 'fat': 2.6, 'carbs': 0.04, 'fiber': 0}
    },
    
    # 更多鱼类
    '草鱼': {'purine': 109, 'level': 'medium', 'category': '鱼类',
        'nutrition': {'calories': 113, 'protein': 16.6, 'fat': 5.2, 'carbs': 0, 'fiber': 0}
    },
    '鲫鱼': {'purine': 137, 'level': 'medium', 'category': '鱼类',
        'nutrition': {'calories': 108, 'protein': 17.1, 'fat': 2.7, 'carbs': 2.8, 'fiber': 0}
    },
    '黄鱼': {'purine': 135, 'level': 'medium', 'category': '鱼类',
        'nutrition': {'calories': 99, 'protein': 17.9, 'fat': 2.5, 'carbs': 0, 'fiber': 0}
    },
    '鲈鱼': {'purine': 70, 'level': 'medium', 'category': '鱼类',
        'nutrition': {'calories': 105, 'protein': 18.6, 'fat': 3.4, 'carbs': 0, 'fiber': 0}
    },
    '三文鱼': {'purine': 250, 'level': 'high', 'category': '鱼类',
        'nutrition': {'calories': 208, 'protein': 22.1, 'fat': 12.4, 'carbs': 0, 'fiber': 0}
    },
    '金枪鱼': {'purine': 142, 'level': 'medium', 'category': '鱼类',
        'nutrition': {'calories': 144, 'protein': 23.3, 'fat': 4.9, 'carbs': 0, 'fiber': 0}
    },
    
    # 调料和其他
    '醋': {'purine': 0, 'level': 'low', 'category': '调料',
        'nutrition': {'calories': 6, 'protein': 0.1, 'fat': 0, 'carbs': 2.2, 'fiber': 0}
    },
    '酱油': {'purine': 63, 'level': 'medium', 'category': '调料',
        'nutrition': {'calories': 63, 'protein': 5.6, 'fat': 0.1, 'carbs': 10.1, 'fiber': 0.9}
    },
    '盐': {'purine': 0, 'level': 'low', 'category': '调料',
        'nutrition': {'calories': 0, 'protein': 0, 'fat': 0, 'carbs': 0, 'fiber': 0}
    },
    '糖': {'purine': 0, 'level': 'low', 'category': '调料',
        'nutrition': {'calories': 400, 'protein': 0, 'fat': 0, 'carbs': 100, 'fiber': 0}
    },
    '料酒': {'purine': 3, 'level': 'low', 'category': '调料',
        'nutrition': {'calories': 103, 'protein': 1.2, 'fat': 0, 'carbs': 5.0, 'fiber': 0}
    }
}

def allowed_file(filename):
    """检查文件扩展名是否允许"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def call_doubao_api(image_path):
    """调用豆包API识别图片中的食物"""
    try:
        # 将图片转换为base64
        with open(image_path, 'rb') as image_file:
            image_data = base64.b64encode(image_file.read()).decode('utf-8')
            image_url = f"data:image/jpeg;base64,{image_data}"
        
        # 调用豆包API
        response = requests.post(
            'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
            headers={
                'Content-Type': 'application/json',
                'Authorization': 'Bearer 1c50bb13-bc67-4f64-9134-eeda588faede'
            },
            json={
                "model": "doubao-seed-1-6-flash-250715",
                "messages": [
                    {
                        "content": [
                            {
                                "image_url": {
                                    "url": image_url
                                },
                                "type": "image_url"
                            },
                            {
                                "text": "请仔细识别图片中的所有食物，包括主菜、配菜、蔬菜、海鲜、肉类等。请尽可能详细地识别每一种食物，包括：\n1. 海鲜类：螃蟹、虾、蛤蜊、扇贝、牡蛎、鱼类等\n2. 肉类：猪肉、牛肉、鸡肉等\n3. 蔬菜类：黄瓜、豆角、白菜、萝卜、葱、韭菜、蒜苗、青葱等\n4. 豆制品：豆腐、豆皮、腐皮等\n5. 其他食物\n\n特别注意识别绿色蔬菜，如葱、韭菜、蒜苗等。只返回食物名称，多个食物用逗号分隔。例如：螃蟹,皮皮虾,蛤蜊,黄瓜,豆腐皮,韭菜,葱",
                                "type": "text"
                            }
                        ],
                        "role": "user"
                    }
                ]
            },
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get('choices') and data['choices'][0].get('message'):
                content = data['choices'][0]['message']['content']
                # 解析识别到的食物名称
                foods = [food.strip() for food in content.split(',') if food.strip()]
                logger.info(f"豆包API识别成功: {foods}")
                return {
                    'success': True,
                    'foods': foods,
                    'raw_response': content
                }
            else:
                logger.warning(f"豆包API返回格式不正确: {data}")
                return {'success': False, 'error': '返回格式不正确', 'foods': []}
        else:
            logger.warning(f"豆包API请求失败: {response.status_code} - {response.text}")
            return {'success': False, 'error': f'API请求失败: {response.status_code}', 'foods': []}
            
    except requests.exceptions.Timeout:
        logger.warning("豆包API请求超时")
        return {'success': False, 'error': '请求超时', 'foods': []}
    except requests.exceptions.RequestException as e:
        logger.warning(f"豆包API请求异常: {str(e)}")
        return {'success': False, 'error': f'请求异常: {str(e)}', 'foods': []}
    except Exception as e:
        logger.error(f"豆包API调用失败: {str(e)}")
        return {'success': False, 'error': str(e), 'foods': []}

def simulate_ai_recognition():
    """模拟AI识别过程"""
    # 随机选择1-4种食物
    food_names = list(PURINE_DATABASE.keys())
    num_foods = random.randint(1, 4)
    
    recognized_foods = []
    selected_foods = random.sample(food_names, min(num_foods, len(food_names)))
    
    for food_name in selected_foods:
        food_data = PURINE_DATABASE[food_name].copy()
        food_data['name'] = food_name
        food_data['confidence'] = round(random.uniform(0.7, 0.99), 2)
        recognized_foods.append(food_data)
    
    return recognized_foods

def generate_suggestions(foods):
    """生成饮食建议"""
    high_purine_foods = [f for f in foods if f['level'] == 'high']
    medium_purine_foods = [f for f in foods if f['level'] == 'medium']
    low_purine_foods = [f for f in foods if f['level'] == 'low']
    
    suggestions = []
    
    if high_purine_foods:
        suggestions.append("⚠️ 检测到高嘌呤食物，建议痛风患者严格避免或限制食用")
        suggestions.append(f"高嘌呤食物：{', '.join([f['name'] for f in high_purine_foods])}")
    
    if medium_purine_foods:
        suggestions.append("⚡ 检测到中嘌呤食物，建议适量食用，控制频次")
        suggestions.append(f"中嘌呤食物：{', '.join([f['name'] for f in medium_purine_foods])}")
    
    if low_purine_foods:
        suggestions.append("✅ 检测到低嘌呤食物，可以正常食用")
        suggestions.append(f"低嘌呤食物：{', '.join([f['name'] for f in low_purine_foods])}")
    
    # 通用建议
    suggestions.extend([
        "💧 建议每日饮水量达到2000ml以上",
        "🚫 避免饮酒，特别是啤酒和烈性酒",
        "⚖️ 保持健康体重，避免暴饮暴食",
        "🏃 适量运动，促进尿酸排泄"
    ])
    
    return suggestions

@app.route('/')
def index():
    """主页"""
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def static_files(filename):
    """静态文件服务"""
    return send_from_directory('.', filename)

@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    return jsonify({
        'status': 'ok',
        'message': '痛风嘌呤分析服务运行正常',
        'timestamp': time.time()
    })

@app.route('/api/analyze', methods=['POST'])
def analyze_image():
    """图片分析接口"""
    try:
        # 检查请求中是否有文件
        if 'image' not in request.files:
            return jsonify({'error': '没有上传图片'}), 400
        
        file = request.files['image']
        
        # 检查文件名
        if file.filename == '':
            return jsonify({'error': '没有选择文件'}), 400
        
        # 检查文件类型
        if not allowed_file(file.filename):
            return jsonify({'error': '不支持的文件格式'}), 400
        
        # 检查文件大小
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)
        
        if file_size > MAX_FILE_SIZE:
            return jsonify({'error': '文件大小超过限制(10MB)'}), 400
        
        # 保存文件
        filename = f"{int(time.time())}_{file.filename}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        logger.info(f"保存图片: {filepath}")
        
        # 调用豆包API识别图片
        doubao_result = call_doubao_api(filepath)
        
        # 模拟AI处理时间
        time.sleep(1)
        
        # 根据豆包识别结果生成食物信息
        if doubao_result and doubao_result.get('success') and doubao_result.get('foods'):
            recognized_foods = process_doubao_foods(doubao_result['foods'])
            logger.info(f"基于豆包API识别结果生成了 {len(recognized_foods)} 种食物")
        else:
            # 降级：使用模拟AI识别
            recognized_foods = simulate_ai_recognition()
            logger.info("使用模拟AI识别作为降级方案")
        
        # 生成建议
        suggestions = generate_suggestions(recognized_foods)
        
        # 计算风险等级
        risk_level = 'low'
        if any(food['level'] == 'high' for food in recognized_foods):
            risk_level = 'high'
        elif any(food['level'] == 'medium' for food in recognized_foods):
            risk_level = 'medium'
        
        result = {
            'success': True,
            'foods': recognized_foods,
            'suggestions': suggestions,
            'risk_level': risk_level,
            'analysis_time': time.time(),
            'image_path': filepath,
            'doubao_used': doubao_result is not None and doubao_result.get('success', False)
        }
        
        logger.info(f"分析完成，识别到 {len(recognized_foods)} 种食物")
        
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"分析失败: {str(e)}")
        return jsonify({'error': f'分析失败: {str(e)}'}), 500

def process_doubao_foods(food_names):
    """处理豆包API识别的食物名称，匹配嘌呤数据库"""
    recognized_foods = []
    
    for food_name in food_names:
        # 直接匹配
        if food_name in PURINE_DATABASE:
            food_info = PURINE_DATABASE[food_name].copy()
            food_info['name'] = food_name
            food_info['confidence'] = 0.95  # 高置信度
            recognized_foods.append(food_info)
        else:
            # 模糊匹配
            matched_food = find_similar_food(food_name)
            if matched_food:
                food_info = PURINE_DATABASE[matched_food].copy()
                food_info['name'] = matched_food
                food_info['confidence'] = 0.75  # 中等置信度
                food_info['original_name'] = food_name  # 保存原始识别名称
                recognized_foods.append(food_info)
            else:
                # 未找到匹配的食物，记录日志但不添加到结果中
                logger.warning(f"未找到食物 '{food_name}' 的嘌呤数据，已跳过")
    
    return recognized_foods

def find_similar_food(food_name):
    """查找相似的食物名称"""
    # 简单的关键词匹配
    keywords_map = {
        '猪': ['猪肉', '猪肝'],
        '牛': ['牛肉', '牛肝'],
        '鸡': ['鸡肉', '鸡肝'],
        '鱼': ['鲤鱼', '带鱼'],
        '菜': ['白菜', '菠菜'],
        '豆': ['黄豆', '绿豆'],
        '蛋': ['鸡蛋'],
        '奶': ['牛奶'],
        '米': ['米饭'],
        '面': ['面条'],
        '蟹': ['螃蟹', '大闸蟹'],
        '虾': ['虾', '皮皮虾', '对虾'],
        '蛤': ['花蛤', '蛤蜊'],
        '贝': ['扇贝'],
        '蚝': ['牡蛎', '生蚝'],
        '鲍': ['鲍鱼'],
        '海参': ['海参']
    }
    
    # 直接匹配常见海鲜别名
    seafood_aliases = {
        '大螃蟹': '螃蟹',
        '梭子蟹': '螃蟹',
        '青蟹': '螃蟹',
        '河蟹': '螃蟹',
        '海蟹': '螃蟹',
        '基围虾': '虾',
        '白虾': '虾',
        '青虾': '虾',
        '龙虾': '虾',
        '文蛤': '花蛤',
        '白蛤': '花蛤',
        '青口': '花蛤',
        '海蛎': '牡蛎',
        '蚝仔': '牡蛎'
    }
    
    # 先检查别名匹配
    for alias, standard_name in seafood_aliases.items():
        if alias in food_name:
            if standard_name in PURINE_DATABASE:
                return standard_name
    
    # 再检查关键词匹配
    for keyword, foods in keywords_map.items():
        if keyword in food_name:
            for food in foods:
                if food in PURINE_DATABASE:
                    return food
    
    return None

@app.route('/api/purine-info/<food_name>', methods=['GET'])
def get_purine_info(food_name):
    """获取特定食物的嘌呤信息"""
    if food_name in PURINE_DATABASE:
        info = PURINE_DATABASE[food_name].copy()
        info['name'] = food_name
        return jsonify(info)
    else:
        return jsonify({'error': '未找到该食物的嘌呤信息'}), 404

@app.route('/api/foods', methods=['GET'])
def get_all_foods():
    """获取所有食物列表"""
    foods = []
    for name, data in PURINE_DATABASE.items():
        food_info = data.copy()
        food_info['name'] = name
        foods.append(food_info)
    
    # 按嘌呤含量排序
    foods.sort(key=lambda x: x['purine'], reverse=True)
    
    return jsonify(foods)

@app.route('/api/foods/search', methods=['GET'])
def search_foods():
    """搜索食物"""
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify([])
    
    results = []
    for name, data in PURINE_DATABASE.items():
        if query in name or query in data['category']:
            food_info = data.copy()
            food_info['name'] = name
            results.append(food_info)
    
    return jsonify(results)

@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    """获取数据库统计信息"""
    total_foods = len(PURINE_DATABASE)
    high_purine = sum(1 for data in PURINE_DATABASE.values() if data['level'] == 'high')
    medium_purine = sum(1 for data in PURINE_DATABASE.values() if data['level'] == 'medium')
    low_purine = sum(1 for data in PURINE_DATABASE.values() if data['level'] == 'low')
    
    categories = {}
    for data in PURINE_DATABASE.values():
        category = data['category']
        categories[category] = categories.get(category, 0) + 1
    
    return jsonify({
        'total_foods': total_foods,
        'purine_levels': {
            'high': high_purine,
            'medium': medium_purine,
            'low': low_purine
        },
        'categories': categories
    })

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': '接口不存在'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': '服务器内部错误'}), 500

if __name__ == '__main__':
    import sys
    port = 5001  # 默认端口
    
    # 检查命令行参数
    if len(sys.argv) > 1:
        for i, arg in enumerate(sys.argv):
            if arg == '--port' and i + 1 < len(sys.argv):
                try:
                    port = int(sys.argv[i + 1])
                except ValueError:
                    print("❌ 端口号必须是数字")
                    sys.exit(1)
    
    print("🚀 启动痛风嘌呤分析服务器...")
    print(f"📱 访问地址: http://localhost:{port}")
    print("📚 API文档:")
    print("   - GET  /api/health          健康检查")
    print("   - POST /api/analyze         图片分析")
    print("   - GET  /api/foods           获取所有食物")
    print("   - GET  /api/foods/search    搜索食物")
    print("   - GET  /api/statistics      统计信息")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=port, debug=True)