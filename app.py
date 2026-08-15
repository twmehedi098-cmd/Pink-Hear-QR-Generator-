from flask import Flask, render_template, request
import qrcode
import numpy as np
from PIL import Image, ImageDraw
import io
import base64

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html', qr_image=None)

@app.route('/generate', methods=['POST'])
def generate():
    url = request.form.get('url')
    
    # 1. লেভেল 'H' দিয়ে QR জেনারেট করা (যাতে ৩০% নষ্ট হলেও কাজ করে)
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    array = np.array(matrix, dtype=np.uint8) * 255
    size = array.shape[0]

    # 2. হার্ট শেপের মাস্ক তৈরি করা
    final_array = np.ones((size, size), dtype=np.uint8) * 255  # সাদা ব্যাকগ্রাউন্ড
    center = size // 2
    scale = size // 2.8

    for y in range(size):
        for x in range(size):
            # হার্টের ম্যাথ ফর্মুলা
            nx = (x - center) / scale
            ny = (center - y) / scale
            if (nx**2 + ny**2 - 1)**3 - (nx**2) * (ny**3) <= 0:
                if y < array.shape[0] and x < array.shape[1] and array[y][x] == 0:
                    final_array[y][x] = 0  # কালো (হার্টের ভেতরে)

    # 3. ছবিতে রূপান্তর ও পিঙ্ক কালার করা
    img = Image.fromarray(final_array, mode='L') # গ্রেস্কেল
    img = img.convert("RGBA")
    
    # ডেটা পিক্সেল লুপ করে কালোকে পিঙ্কে বদলানো
    datas = img.getdata()
    new_data = []
    for item in datas:
        # যদি পিক্সেল কালো হয় (RGB: 0,0,0)
        if item[0] < 128: 
            new_data.append((233, 30, 99, 255)) # পিঙ্ক কালার (RGB)
        else:
            new_data.append((255, 255, 255, 255)) # সাদা
    img.putdata(new_data)

    # 4. বেস৬৪ এ কনভার্ট করে HTML এ পাঠানো
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()

    return render_template('index.html', qr_image=img_str)

if __name__ == '__main__':
    app.run(debug=True)