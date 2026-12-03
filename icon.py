from PIL import Image, ImageDraw, ImageFont

FONT = "fonts/amagist.otf"     # your font file
TEXT = "LS"
BG = (242, 242, 240, 255)      # page colour #F2F2F0
INK = (17, 17, 17, 255)        # #111111
FILL = 0.74                    # how much of the square the letters fill

def render(size):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=size * 0.22, fill=BG)
    # find the largest font size where the text fits
    fs = size
    while fs > 4:
        f = ImageFont.truetype(FONT, fs)
        l, t, r, b = d.textbbox((0, 0), TEXT, font=f)
        if (r - l) <= size * FILL and (b - t) <= size * FILL:
            break
        fs -= 1
    x = (size - (r - l)) / 2 - l
    y = (size - (b - t)) / 2 - t
    d.text((x, y), TEXT, font=f, fill=INK)
    return img

render(512).save("icon-512.png")
render(180).save("apple-touch-icon.png")
render(256).save("favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("done")