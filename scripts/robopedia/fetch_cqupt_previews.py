#!/usr/bin/env python3
"""Fetch HXC/CQUPT category preview images for the 重邮 board (local dev only)."""
from __future__ import annotations

import shutil
import urllib.request
from pathlib import Path

RB = Path(__file__).resolve().parents[2] / ".robopedia"
OUT = RB / "cqupt-previews"
BASE = "https://rcbbs.top/uploads/default/optimized/1X/"
IMAGES = {
    "frame.jpg": "e394fa491f45357273ddd5b23646d989f3707f19_2_690x388.jpeg",
    "tube.png": "a60c83f30587e249fdf4c8af2f7d49d2c03d2530_2_690x388.png",
    "profile.png": "3b4eca320a5eca887e24e3f2dfd98b94e4c05745_2_690x388.png",
    "board.jpg": "59ea4a507d6cd18cbee0038a2df955600972d3e8_2_659x500.jpeg",
    "square-nut.png": "b7e9296c5e644da633b1108f81b4f72bda764d5c_2_690x468.png",
    "fasteners.png": "315e7a982cf51697d51b15b4510ef5a45fc018d3_2_659x500.png",
    "mgn.png": "15aaba4f5e9b136d67cb0631396813946d71fb52_2_690x468.png",
    "mgw.png": "44b1adb5e78e59f940a218d79756ae5fc6464f4d_2_690x468.png",
    "motors.png": "2d8a276c67ffd85eef0e3a39a58152c78c1794d2_2_690x468.png",
    "sensors.png": "b6b3c4473218e3e9e1cd268622fc0ed4ce3f2c52_2_690x468.png",
    "dji-battery.png": "f385e600d7f0463fcb90285a6127f3a7dd662dc4_2_690x468.png",
    "pneumatics.png": "fd45a358184aa5354e9f06336889730bd8d6fcc6_2_690x468.png",
    "wheels.png": "f81646bd2808d89af9ecdbd038dde191f12f3483_2_690x468.png",
    "referee.jpg": "4880205fa7ccac8a51159a92715b55498ed8d6b5_2_690x468.jpeg",
    "misc.png": "7d26a3f75a0d6a0b74efb3dc2ab0c7cabd7c5f3d_2_690x468.png",
    "features.png": "93ae97d968c52993e5bdd6609df51068c383ccf9_2_690x468.png",
}
LOCAL = {
    "hgh.jpg": "设计库（根目录！！）/机械/1.标准件/上海林邓线性导向/HGH/HGH系列图解.jpeg",
    "hgw.jpg": "设计库（根目录！！）/机械/1.标准件/上海林邓线性导向/HGW/HGW系列图解.jpeg",
    "egh.jpg": "设计库（根目录！！）/机械/1.标准件/上海林邓线性导向/EGH/EGH系列图解.jpeg",
    "egw.jpg": "设计库（根目录！！）/机械/1.标准件/上海林邓线性导向/EGW/EGW系列图解.jpeg",
    "mgn-local.jpg": "设计库（根目录！！）/机械/1.标准件/上海林邓线性导向/MGN/MGN系列图解.jpeg",
    "mgw-local.jpg": "设计库（根目录！！）/机械/1.标准件/上海林邓线性导向/MGW/MGW系列图解.jpeg",
    "airtac.jpg": "设计库（根目录！！）/机械/5.气路元件/气动接头/AIRTAC接头说明_标件_01.jpg",
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, tail in IMAGES.items():
        dest = OUT / name
        if dest.exists() and dest.stat().st_size > 1000:
            continue
        url = BASE + tail
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=40) as r:
            dest.write_bytes(r.read())
        print("downloaded", name, dest.stat().st_size)
    root = Path("D:/Work/Assets/重邮标准机械元件库/CQUPT_Mechanical_Library_V4")
    for name, rel in LOCAL.items():
        src = root / rel
        if src.exists():
            shutil.copyfile(src, OUT / name)
            print("copied", name)
    print("previews:", len(list(OUT.glob("*"))), "->", OUT)


if __name__ == "__main__":
    main()
