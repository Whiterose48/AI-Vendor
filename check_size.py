from PIL import Image
path = r"D:\AI-Vendor\frontend\src\assets\7-eleven_logo.png"
with Image.open(path) as img:
    print(f"SIZE:{img.width}x{img.height}")
