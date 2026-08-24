import unittest
from app import app, generate_heart_qr

class AppTestCase(unittest.TestCase):
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True

    def test_home_page_get(self):
        response = self.app.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertIn(b'Heart Shape QR Code Generator', response.data)
        self.assertIn(b'data:image/png;base64,', response.data)

    def test_generate_post(self):
        response = self.app.post('/generate', data={
            'url': 'https://example.com',
            'fg_color': '#e11d48',
            'bg_color': '#ffffff'
        })
        self.assertEqual(response.status_code, 200)
        self.assertIn(b'Heart Shape QR Code Generator', response.data)
        self.assertIn(b'data:image/png;base64,', response.data)

    def test_generate_heart_qr_helper(self):
        img_str = generate_heart_qr("https://pretty-qr.com", "#e11d48", "#ffffff")
        self.assertIsInstance(img_str, str)
        self.assertTrue(len(img_str) > 100)

if __name__ == '__main__':
    unittest.main()
