from flask import Flask, render_template, request
import qrcode
import numpy as np
from PIL import Image
import io
import base64

app = Flask(__name__)

def hex_to_rgb(hex_str, default=(225, 29, 72)):
    if not hex_str:
        return default
    hex_str = hex_str.lstrip('#')
    if len(hex_str) == 6:
        try:
            return tuple(int(hex_str[i:i+2], 16) for i in (0, 2, 4))
        except ValueError:
            pass
    return default

def generate_heart_qr(url, fg_color_hex="#e11d48", bg_color_hex="#ffffff"):
    if not url:
        url = "https://pretty-qr.com"

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=12,
        border=3,
    )
    qr.add_data(url)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    array = np.array(matrix, dtype=np.uint8) * 255
    height, width = array.shape

    fg_rgb = hex_to_rgb(fg_color_hex, (225, 29, 72))
    bg_rgb = hex_to_rgb(bg_color_hex, (255, 255, 255))

    center_y = height / 2.0
    center_x = width / 2.0
    scale = min(height, width) / 2.7

    img_data = np.full((height, width, 4), (*bg_rgb, 255), dtype=np.uint8)

    for y in range(height):
        for x in range(width):
            nx = (x - center_x) / scale
            ny = (center_y - y) / scale
            inside_heart = ((nx**2 + ny**2 - 1.0)**3 - (nx**2) * (ny**3)) <= 0

            if inside_heart:
                if array[y, x] == 0:
                    img_data[y, x] = (*fg_rgb, 255)
                else:
                    img_data[y, x] = (*bg_rgb, 255)
            else:
                img_data[y, x] = (255, 255, 255, 0)

    img = Image.fromarray(img_data, mode="RGBA")
    img = img.resize((450, 450), Image.NEAREST)

    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    return base64.b64encode(buffered.getvalue()).decode()

@app.route('/', methods=['GET', 'POST'])
def index():
    url = "https://pretty-qr.com"
    fg_color = "#e11d48"
    bg_color = "#ffffff"

    if request.method == 'POST':
        url = request.form.get('url', url)
        fg_color = request.form.get('fg_color', fg_color)
        bg_color = request.form.get('bg_color', bg_color)
    elif request.method == 'GET' and request.args.get('url'):
        url = request.args.get('url', url)
        fg_color = request.args.get('fg_color', fg_color)
        bg_color = request.args.get('bg_color', bg_color)

    qr_image = generate_heart_qr(url, fg_color, bg_color)

    return render_template('index.html',
                           url=url,
                           fg_color=fg_color,
                           bg_color=bg_color,
                           qr_image=qr_image)

@app.route('/generate', methods=['POST'])
def generate():
    url = request.form.get('url', 'https://pretty-qr.com')
    fg_color = request.form.get('fg_color', '#e11d48')
    bg_color = request.form.get('bg_color', '#ffffff')

    qr_image = generate_heart_qr(url, fg_color, bg_color)
    return render_template('index.html',
                           url=url,
                           fg_color=fg_color,
                           bg_color=bg_color,
                           qr_image=qr_image)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
