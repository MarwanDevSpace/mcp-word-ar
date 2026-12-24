#!/usr/bin/env python3
"""
mcp-word-ar v2.1.0 — Built-in Python Visual Studio
Renders publication-grade, Arabic-shaped (arabic_reshaper + python-bidi) high-DPI PNG charts,
diagrams, process flows, architecture stacks, and bespoke geometric cover banners.

Reads a JSON spec from stdin (or argv[1] JSON file path) and prints strict JSON metadata to stdout.
Zero temporary files are left behind.
"""

import json
import math
import os
import re
import sys

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Polygon, Circle, Rectangle

import arabic_reshaper
from bidi.algorithm import get_display
from PIL import Image, ImageDraw, ImageFont

ARABIC_RE = re.compile(r"[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]")


def hex_color(val: str, fallback: str = "#1B365D") -> str:
    if not val:
        return fallback
    cleaned = val.strip().lstrip("#")
    if re.fullmatch(r"[0-9A-Fa-f]{6}", cleaned):
        return f"#{cleaned}"
    return fallback


def hex_to_rgb(val: str):
    h = hex_color(val).lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def hex_to_rgba(val: str, alpha: int = 255):
    r, g, b = hex_to_rgb(val)
    return (r, g, b, max(0, min(255, alpha)))


def lighten_hex(val: str, factor: float = 0.85) -> str:
    r, g, b = hex_to_rgb(val)
    nr = int(r + (255 - r) * factor)
    ng = int(g + (255 - g) * factor)
    nb = int(b + (255 - b) * factor)
    return f"#{nr:02X}{ng:02X}{nb:02X}"


def has_arabic(text: str) -> bool:
    return bool(text and ARABIC_RE.search(text))


def shape_text(text: str) -> str:
    """Reshapes Arabic text with proper contextual joining and BiDi display ordering."""
    if not text:
        return ""
    s = str(text)
    if not has_arabic(s):
        return s
    try:
        reshaped = arabic_reshaper.reshape(s)
        return get_display(reshaped)
    except Exception:
        return s


def wrap_arabic_lines(text: str, max_chars: int = 26) -> str:
    """Wraps words cleanly BEFORE Arabic reshaping while preserving explicit newline breaks."""
    raw_lines = str(text).splitlines()
    if not raw_lines:
        return ""
    lines = []
    for raw_line in raw_lines:
        words = raw_line.split()
        if not words:
            continue
        curr = []
        curr_len = 0
        for w in words:
            add_len = len(w) + (1 if curr else 0)
            if curr and curr_len + add_len > max_chars:
                lines.append(shape_text(" ".join(curr)))
                curr = [w]
                curr_len = len(w)
            else:
                curr.append(w)
                curr_len += add_len
        if curr:
            lines.append(shape_text(" ".join(curr)))
    return "\n".join(lines)


def find_arabic_font_path(bold: bool = False) -> str | None:
    """
    Finds an installed TrueType font with COMPLETE Arabic Presentation Forms-A/B glyphs
    (required by arabic_reshaper output so zero '▯' tofu boxes appear).
    Note: DUBAI-*.TTF lacks several isolated Presentation Forms-B glyphs, so Tahoma/Arial/Amiri come first!
    """
    win_fonts = os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts")
    user_fonts = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "Windows", "Fonts")
    candidates_bold = [
        "tahomabd.ttf",
        "arialbd.ttf",
        "Amiri-Bold.ttf",
        "tradbdo.ttf",
        "Cairo-Bold.ttf",
    ]
    candidates_reg = [
        "tahoma.ttf",
        "arial.ttf",
        "Amiri-Regular.ttf",
        "trado.ttf",
        "Cairo-Regular.ttf",
    ]
    order = candidates_bold + candidates_reg if bold else candidates_reg + candidates_bold

    search_dirs = [d for d in (win_fonts, user_fonts, "/usr/share/fonts", "/Library/Fonts") if d and os.path.isdir(d)]
    for d in search_dirs:
        for fname in order:
            fpath = os.path.join(d, fname)
            if os.path.isfile(fpath):
                return fpath
    for d in search_dirs:
        for root, _, files in os.walk(d):
            low_map = {f.lower(): os.path.join(root, f) for f in files if f.lower().endswith((".ttf", ".otf"))}
            for target in ("tahoma", "arial", "amiri", "dejavusans", "noto"):
                for k, path_val in low_map.items():
                    if target in k and ("bold" in k or "bd" in k) == bold:
                        return path_val
    return None


def get_mpl_font(size: float, bold: bool = False):
    fp = find_arabic_font_path(bold=bold)
    if fp:
        return font_manager.FontProperties(fname=fp, size=size)
    return font_manager.FontProperties(size=size)


def get_palette(spec: dict) -> dict:
    p = spec.get("palette") or {}
    return {
        "primary": hex_color(p.get("primary"), "#1B365D"),
        "accent": hex_color(p.get("accent"), "#0D9488"),
        "textBody": hex_color(p.get("textBody"), "#1E293B"),
        "textMuted": hex_color(p.get("textMuted"), "#64748B"),
        "surfaceLight": hex_color(p.get("surfaceLight"), "#F1F5F9"),
        "surfaceVerse": hex_color(p.get("surfaceVerse"), "#F8FAFC"),
        "borderSubtle": hex_color(p.get("borderSubtle"), "#CBD5E1"),
    }


def make_series_colors(pal: dict, n: int) -> list[str]:
    base = [
        pal["primary"],
        pal["accent"],
        "#B45309",
        "#4F46E5",
        "#0F766E",
        "#7C2D12",
        "#334155",
    ]
    out = []
    for i in range(n):
        out.append(base[i % len(base)])
    return out


def setup_clean_axes(fig, ax, pal, title="", subtitle="", source="", is_rtl=True):
    fig.patch.set_facecolor("#FFFFFF")
    ax.set_facecolor("#FFFFFF")
    for spine in ("top", "right"):
        ax.spines[spine].set_visible(False)
    for spine in ("left", "bottom"):
        ax.spines[spine].set_color(pal["borderSubtle"])
        ax.spines[spine].set_linewidth(0.9)

    title_fp = get_mpl_font(14.5, bold=True)
    sub_fp = get_mpl_font(10.0, bold=False)
    src_fp = get_mpl_font(8.2, bold=False)

    ha = "right" if is_rtl else "left"
    tx = 0.96 if is_rtl else 0.04
    if title:
        fig.text(tx, 0.955, shape_text(title), fontproperties=title_fp, color=pal["primary"], ha=ha, va="top")
    if subtitle:
        fig.text(tx, 0.880, shape_text(subtitle), fontproperties=sub_fp, color=pal["textMuted"], ha=ha, va="top")
    if source:
        fig.text(tx, 0.028, shape_text(source), fontproperties=src_fp, color=pal["textMuted"], ha=ha, va="bottom")


def render_bar_chart(spec: dict, out_path: str):
    pal = get_palette(spec)
    data = spec.get("chartData") or {}
    labels = data.get("labels") or ["أ", "ب", "ج"]
    series = data.get("series") or [{"name": "القيمة", "values": [40, 65, 85]}]
    orientation = data.get("orientation", "vertical")
    unit = data.get("unit", "")
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1500))
    h_px = int(spec.get("heightPx", 820))

    if is_rtl and orientation == "vertical":
        # Reverse order for intuitive RTL reading (first category on the right)
        labels_disp = [wrap_arabic_lines(l, 18) for l in reversed(labels)]
        series_vals = [list(reversed(s.get("values", []))) for s in series]
    else:
        labels_disp = [wrap_arabic_lines(l, 22) for l in labels]
        series_vals = [list(s.get("values", [])) for s in series]

    left_margin = 0.09
    if orientation == "horizontal":
        max_line_len = max(
            (len(ln) for lbl in labels_disp for ln in lbl.splitlines()),
            default=8,
        )
        left_margin = min(0.32, max(0.18, 0.08 + max_line_len * 0.011))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.subplots_adjust(left=left_margin, right=0.95, top=0.73, bottom=0.19)

    setup_clean_axes(fig, ax, pal, spec.get("title", ""), spec.get("subtitle", ""), spec.get("source", ""), is_rtl)

    colors = make_series_colors(pal, len(series))
    n_labels = len(labels)
    n_series = len(series)
    x = np.arange(n_labels)

    tick_fp = get_mpl_font(9.5, bold=False)
    val_fp = get_mpl_font(9.0, bold=True)
    leg_fp = get_mpl_font(9.2, bold=False)

    width = min(0.68, 0.72 / max(1, n_series))
    if orientation == "horizontal":
        y = np.arange(n_labels)[::-1]
        for s_idx, s in enumerate(series):
            vals = series_vals[s_idx]
            offset = (s_idx - (n_series - 1) / 2.0) * width
            bars = ax.barh(y + offset, vals, height=width * 0.88, color=s.get("colorHex") and hex_color(s["colorHex"]) or colors[s_idx], edgecolor="none", label=shape_text(s.get("name", "")))
            for bar, v in zip(bars, vals):
                ax.text(bar.get_width() + max(1, max(vals) * 0.015), bar.get_y() + bar.get_height() / 2, f"{v}{unit}", va="center", ha="left", fontproperties=val_fp, color=pal["textBody"])
        ax.set_yticks(y)
        ax.set_yticklabels(labels_disp, fontproperties=tick_fp, color=pal["textBody"])
        ax.xaxis.grid(True, linestyle="--", alpha=0.45, color=pal["borderSubtle"])
        ax.set_axisbelow(True)
        ax.set_xlim(0, max([max(v or [1]) for v in series_vals]) * 1.18)
        ax.spines["left"].set_color(pal["borderSubtle"])
    else:
        for s_idx, s in enumerate(series):
            vals = series_vals[s_idx]
            offset = (s_idx - (n_series - 1) / 2.0) * width
            c = s.get("colorHex") and hex_color(s["colorHex"]) or colors[s_idx]
            bars = ax.bar(x + offset, vals, width=width * 0.86, color=c, edgecolor="none", zorder=3, label=shape_text(s.get("name", "")))
            for bar, v in zip(bars, vals):
                ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + max(1, max(vals) * 0.02), f"{v}{unit}", ha="center", va="bottom", fontproperties=val_fp, color=pal["textBody"])
        ax.set_xticks(x)
        ax.set_xticklabels(labels_disp, fontproperties=tick_fp, color=pal["textBody"])
        ax.yaxis.grid(True, linestyle="--", alpha=0.45, color=pal["borderSubtle"], zorder=0)
        ax.set_axisbelow(True)
        ax.set_ylim(0, max([max(v or [1]) for v in series_vals]) * 1.18)

    ax.tick_params(axis="both", colors=pal["textMuted"], labelsize=8.5, length=0)
    if n_series > 1:
        ax.legend(prop=leg_fp, frameon=False, ncol=min(4, n_series), loc="upper center", bbox_to_anchor=(0.5, 1.12))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_line_chart(spec: dict, out_path: str):
    pal = get_palette(spec)
    data = spec.get("chartData") or {}
    labels = data.get("labels") or ["Q1", "Q2", "Q3", "Q4"]
    series = data.get("series") or [{"name": "المؤشر", "values": [20, 42, 60, 88]}]
    unit = data.get("unit", "")
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1500))
    h_px = int(spec.get("heightPx", 800))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.subplots_adjust(left=0.09, right=0.95, top=0.73, bottom=0.19)
    setup_clean_axes(fig, ax, pal, spec.get("title", ""), spec.get("subtitle", ""), spec.get("source", ""), is_rtl)

    colors = make_series_colors(pal, len(series))
    x = np.arange(len(labels))
    tick_fp = get_mpl_font(9.5)
    val_fp = get_mpl_font(8.8, bold=True)
    leg_fp = get_mpl_font(9.2)

    all_vals = []
    for s_idx, s in enumerate(series):
        vals = list(s.get("values", []))
        all_vals.extend(vals)
        c = s.get("colorHex") and hex_color(s["colorHex"]) or colors[s_idx]
        ax.plot(x, vals, marker="o", linewidth=2.6, markersize=6.5, color=c, label=shape_text(s.get("name", "")), zorder=4)
        if s_idx == 0:
            ax.fill_between(x, vals, alpha=0.12, color=c, zorder=2)
        for xi, v in zip(x, vals):
            ax.text(xi, v + (max(vals) - min(vals) if max(vals) != min(vals) else 10) * 0.045, f"{v}{unit}", ha="center", va="bottom", fontproperties=val_fp, color=c)

    ax.set_xticks(x)
    ax.set_xticklabels([wrap_arabic_lines(l, 16) for l in labels], fontproperties=tick_fp, color=pal["textBody"])
    ax.yaxis.grid(True, linestyle="--", alpha=0.45, color=pal["borderSubtle"], zorder=0)
    if all_vals:
        lo, hi = min(all_vals), max(all_vals)
        pad = max(2.0, (hi - lo) * 0.22)
        ax.set_ylim(max(0, lo - pad * 0.5), hi + pad)
    ax.tick_params(axis="both", colors=pal["textMuted"], length=0)
    if len(series) > 1:
        ax.legend(prop=leg_fp, frameon=False, ncol=min(4, len(series)), loc="upper center", bbox_to_anchor=(0.5, 1.12))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_donut_chart(spec: dict, out_path: str):
    pal = get_palette(spec)
    data = spec.get("chartData") or {}
    labels = data.get("labels") or ["أ", "ب", "ج"]
    series0 = (data.get("series") or [{"name": "", "values": [50, 30, 20]}])[0]
    values = series0.get("values") or [50, 30, 20]
    center_label = data.get("centerLabel", "")
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1400))
    h_px = int(spec.get("heightPx", 760))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.patch.set_facecolor("#FFFFFF")
    fig.subplots_adjust(left=0.05, right=0.62, top=0.78, bottom=0.08)

    colors = make_series_colors(pal, len(values))
    wedges, _, autotexts = ax.pie(
        values,
        colors=colors,
        startangle=90,
        autopct="%1.0f%%",
        pctdistance=0.78,
        wedgeprops={"width": 0.40, "edgecolor": "#FFFFFF", "linewidth": 2.5},
    )
    pct_fp = get_mpl_font(9.5, bold=True)
    for t in autotexts:
        t.set_color("#FFFFFF")
        t.set_fontproperties(pct_fp)

    if center_label:
        ax.text(0, 0, wrap_arabic_lines(center_label, 14), ha="center", va="center", fontproperties=get_mpl_font(12, bold=True), color=pal["primary"])

    title_fp = get_mpl_font(14.5, bold=True)
    sub_fp = get_mpl_font(9.8)
    src_fp = get_mpl_font(8.2)
    tx = 0.96 if is_rtl else 0.04
    ha = "right" if is_rtl else "left"
    if spec.get("title"):
        fig.text(tx, 0.93, shape_text(spec["title"]), fontproperties=title_fp, color=pal["primary"], ha=ha, va="top")
    if spec.get("subtitle"):
        fig.text(tx, 0.865, shape_text(spec["subtitle"]), fontproperties=sub_fp, color=pal["textMuted"], ha=ha, va="top")
    if spec.get("source"):
        fig.text(tx, 0.03, shape_text(spec["source"]), fontproperties=src_fp, color=pal["textMuted"], ha=ha, va="bottom")

    total = sum(values) or 1
    leg_labels = [shape_text(f"{lbl} ({round((v/total)*100)}%)") for lbl, v in zip(labels, values)]
    ax.legend(wedges, leg_labels, loc="center left", bbox_to_anchor=(1.04, 0.5), frameon=False, prop=get_mpl_font(10.0))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_process_flow(spec: dict, out_path: str):
    """High-DPI modern step-by-step flow diagram with crisp Arabic-shaped cards & directional arrows."""
    pal = get_palette(spec)
    steps = spec.get("steps") or []
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1600))
    h_px = int(spec.get("heightPx", 560))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.patch.set_facecolor("#FFFFFF")
    ax.set_facecolor("#FFFFFF")
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 38)
    ax.axis("off")
    fig.subplots_adjust(left=0.02, right=0.98, top=0.98, bottom=0.02)

    # Header band
    tx = 97 if is_rtl else 3
    ha = "right" if is_rtl else "left"
    if spec.get("title"):
        ax.text(tx, 34.5, shape_text(spec["title"]), fontproperties=get_mpl_font(15, bold=True), color=pal["primary"], ha=ha, va="top")
    if spec.get("subtitle"):
        ax.text(tx, 30.2, shape_text(spec["subtitle"]), fontproperties=get_mpl_font(9.8), color=pal["textMuted"], ha=ha, va="top")
    if spec.get("source"):
        ax.text(tx, 1.4, shape_text(spec["source"]), fontproperties=get_mpl_font(8.0), color=pal["textMuted"], ha=ha, va="bottom")

    n = max(1, len(steps))
    margin_x = 3.0
    gap = 3.2
    card_w = (100 - margin_x * 2 - gap * (n - 1)) / n
    card_y = 5.5
    card_h = 20.5

    # Position step 0 on the RIGHT for RTL, LEFT for LTR
    colors = make_series_colors(pal, n)
    for i, step in enumerate(steps):
        pos_idx = (n - 1 - i) if is_rtl else i
        cx = margin_x + pos_idx * (card_w + gap)
        accent = hex_color(step.get("accentHex"), colors[i])

        # Soft shadow
        ax.add_patch(FancyBboxPatch((cx + 0.3, card_y - 0.5), card_w, card_h, boxstyle="round,pad=0.3,rounding_size=1.4", facecolor="#E2E8F0", edgecolor="none", zorder=1))
        # Card surface
        ax.add_patch(FancyBboxPatch((cx, card_y), card_w, card_h, boxstyle="round,pad=0.3,rounding_size=1.4", facecolor=pal["surfaceLight"], edgecolor=pal["borderSubtle"], linewidth=1.0, zorder=2))
        # Top accent strip
        ax.add_patch(FancyBboxPatch((cx, card_y + card_h - 1.5), card_w, 1.8, boxstyle="round,pad=0.1,rounding_size=0.9", facecolor=accent, edgecolor="none", zorder=3))

        # Step number badge
        num_txt = str(step.get("badge") or f"{i + 1}")
        badge_x = cx + card_w / 2
        badge_y = card_y + card_h - 4.3
        ax.add_patch(Circle((badge_x, badge_y), radius=2.1, facecolor=accent, edgecolor="#FFFFFF", linewidth=1.6, zorder=4))
        ax.text(badge_x, badge_y, shape_text(num_txt), fontproperties=get_mpl_font(10.5, bold=True), color="#FFFFFF", ha="center", va="center", zorder=5)

        # Title
        title_txt = wrap_arabic_lines(step.get("title", ""), max_chars=max(12, int(card_w * 0.95)))
        ax.text(badge_x, card_y + card_h - 8.6, title_txt, fontproperties=get_mpl_font(11.0, bold=True), color=pal["primary"], ha="center", va="top", zorder=4, linespacing=1.35)

        # Description
        desc = step.get("description", "")
        if desc:
            desc_txt = wrap_arabic_lines(desc, max_chars=max(16, int(card_w * 1.15)))
            ax.text(badge_x, card_y + 7.2, desc_txt, fontproperties=get_mpl_font(8.6), color=pal["textBody"], ha="center", va="top", zorder=4, linespacing=1.45)

        # Directional connector arrow to next step
        if i < n - 1:
            if is_rtl:
                ax_start = (cx - 0.35, card_y + card_h / 2)
                ax_end = (cx - gap + 0.35, card_y + card_h / 2)
            else:
                ax_start = (cx + card_w + 0.35, card_y + card_h / 2)
                ax_end = (cx + card_w + gap - 0.35, card_y + card_h / 2)
            ax.add_patch(FancyArrowPatch(ax_start, ax_end, arrowstyle="-|>,head_length=6,head_width=4", color=pal["accent"], linewidth=2.0, zorder=5))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_architecture_diagram(spec: dict, out_path: str):
    """Layered architectural stack diagram with tier badges, inner component chips, and connectors."""
    pal = get_palette(spec)
    layers = spec.get("layers") or []
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1600))
    h_px = int(spec.get("heightPx", 920))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.patch.set_facecolor("#FFFFFF")
    ax.set_facecolor("#FFFFFF")
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 62)
    ax.axis("off")
    fig.subplots_adjust(left=0.02, right=0.98, top=0.98, bottom=0.02)

    tx = 97 if is_rtl else 3
    ha = "right" if is_rtl else "left"
    if spec.get("title"):
        ax.text(tx, 58.8, shape_text(spec["title"]), fontproperties=get_mpl_font(15, bold=True), color=pal["primary"], ha=ha, va="top")
    if spec.get("subtitle"):
        ax.text(tx, 54.4, shape_text(spec["subtitle"]), fontproperties=get_mpl_font(9.8), color=pal["textMuted"], ha=ha, va="top")
    if spec.get("source"):
        ax.text(tx, 1.5, shape_text(spec["source"]), fontproperties=get_mpl_font(8.0), color=pal["textMuted"], ha=ha, va="bottom")

    n = max(1, len(layers))
    top_y = 49.0
    bot_y = 5.2
    gap_y = 2.6
    layer_h = (top_y - bot_y - gap_y * (n - 1)) / n
    colors = make_series_colors(pal, n)

    for i, layer in enumerate(layers):
        ly = top_y - (i + 1) * layer_h - i * gap_y
        accent = hex_color(layer.get("accentHex"), colors[i])
        tint = lighten_hex(accent, 0.90)

        # Layer outer container
        ax.add_patch(FancyBboxPatch((3, ly), 94, layer_h, boxstyle="round,pad=0.25,rounding_size=1.1", facecolor=tint, edgecolor=accent, linewidth=1.2, zorder=2))

        # Tier label badge (right side for RTL, left side for LTR)
        badge_w = 21.5
        badge_x = (3 + 94 - badge_w) if is_rtl else 3.0
        ax.add_patch(FancyBboxPatch((badge_x, ly), badge_w, layer_h, boxstyle="round,pad=0.1,rounding_size=1.0", facecolor=accent, edgecolor="none", zorder=3))
        ax.text(badge_x + badge_w / 2, ly + layer_h / 2, wrap_arabic_lines(layer.get("name", ""), 18), fontproperties=get_mpl_font(10.0, bold=True), color="#FFFFFF", ha="center", va="center", zorder=4, linespacing=1.3)

        # Component chips
        comps = layer.get("components") or []
        if comps:
            area_x = 4.6 if is_rtl else (3.0 + badge_w + 1.6)
            area_w = 94.0 - badge_w - 3.2
            m = len(comps)
            c_gap = 1.6
            chip_w = (area_w - c_gap * (m - 1)) / m
            for j, comp in enumerate(comps):
                cj = (m - 1 - j) if is_rtl else j
                chx = area_x + cj * (chip_w + c_gap)
                ax.add_patch(FancyBboxPatch((chx, ly + layer_h * 0.17), chip_w, layer_h * 0.66, boxstyle="round,pad=0.12,rounding_size=0.8", facecolor="#FFFFFF", edgecolor=pal["borderSubtle"], linewidth=0.9, zorder=3))
                ax.text(chx + chip_w / 2, ly + layer_h / 2, wrap_arabic_lines(comp, max(12, int(chip_w * 1.15))), fontproperties=get_mpl_font(8.9, bold=False), color=pal["textBody"], ha="center", va="center", zorder=4, linespacing=1.32)

        # Downward connector arrow to next layer
        if i < n - 1:
            ax.add_patch(FancyArrowPatch((50, ly - 0.15), (50, ly - gap_y + 0.15), arrowstyle="-|>,head_length=5.5,head_width=3.8", color=pal["accent"], linewidth=1.8, zorder=5))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_cover_banner(spec: dict, out_path: str):
    """
    Bespoke geometric cover banner rendered cleanly with PIL supersampling (NO cheesy clip-art, ZERO text).
    Motifs: islamic_geometric | tech_grid | executive_waves | academic_ribbon | minimal_architectural
    """
    pal = get_palette(spec)
    motif = spec.get("motif", "tech_grid")
    w = int(spec.get("widthPx", 1600))
    h = int(spec.get("heightPx", 500))

    scale = 2  # 2x supersample for silky anti-aliased geometry
    sw, sh = w * scale, h * scale
    img = Image.new("RGBA", (sw, sh), hex_to_rgba(pal["primary"], 255))
    draw = ImageDraw.Draw(img, "RGBA")

    prim_rgb = hex_to_rgb(pal["primary"])
    acc_rgb = hex_to_rgb(pal["accent"])
    light_rgb = hex_to_rgb(pal["surfaceLight"])

    # Soft directional gradient background
    for x in range(0, sw, 4):
        t = x / sw
        r = int(prim_rgb[0] * (1 - 0.25 * t) + acc_rgb[0] * (0.25 * t))
        g = int(prim_rgb[1] * (1 - 0.25 * t) + acc_rgb[1] * (0.25 * t))
        b = int(prim_rgb[2] * (1 - 0.25 * t) + acc_rgb[2] * (0.25 * t))
        draw.rectangle([x, 0, x + 4, sh], fill=(r, g, b, 255))

    if motif == "tech_grid":
        # Crisp blueprint coordinate grid + glowing nodes + diagonal circuit trace
        step = 64 * scale // 2
        for gx in range(0, sw, step):
            draw.line([(gx, 0), (gx, sh)], fill=(255, 255, 255, 22), width=2)
        for gy in range(0, sh, step):
            draw.line([(0, gy), (sw, gy)], fill=(255, 255, 255, 22), width=2)
        # Accent diagonal planes
        draw.polygon([(int(sw * 0.68), 0), (sw, 0), (sw, sh), (int(sw * 0.56), sh)], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 65))
        draw.polygon([(int(sw * 0.78), 0), (sw, 0), (sw, sh), (int(sw * 0.68), sh)], fill=(255, 255, 255, 24))
        # Connected architectural nodes
        pts = [
            (int(sw * 0.08), int(sh * 0.72)),
            (int(sw * 0.20), int(sh * 0.34)),
            (int(sw * 0.34), int(sh * 0.56)),
            (int(sw * 0.48), int(sh * 0.24)),
            (int(sw * 0.62), int(sh * 0.62)),
            (int(sw * 0.76), int(sh * 0.32)),
            (int(sw * 0.90), int(sh * 0.58)),
        ]
        for p1, p2 in zip(pts[:-1], pts[1:]):
            draw.line([p1, p2], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 190), width=5)
        for px, py in pts:
            draw.ellipse([px - 22, py - 22, px + 22, py + 22], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 70))
            draw.ellipse([px - 10, py - 10, px + 10, py + 10], fill=(255, 255, 255, 235))
        # Fine bottom accent bar
        draw.rectangle([0, sh - 16, sw, sh], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 255))

    elif motif == "islamic_geometric":
        # Subtle 8-point star geometric lattice pattern inspired by classical Arabic architecture
        tile = 220
        for cy in range(tile // 2, sh + tile, tile):
            for cx in range(tile // 2, sw + tile, tile):
                rad = 78
                pts_a = [(cx + rad * math.cos(math.radians(a)), cy + rad * math.sin(math.radians(a))) for a in range(0, 360, 90)]
                pts_b = [(cx + rad * math.cos(math.radians(a + 45)), cy + rad * math.sin(math.radians(a + 45))) for a in range(0, 360, 90)]
                draw.polygon(pts_a, outline=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 95), width=4)
                draw.polygon(pts_b, outline=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 95), width=4)
                draw.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], outline=(255, 255, 255, 48), width=3)
        # Calm side vignette frame
        draw.rectangle([28, 28, sw - 28, sh - 28], outline=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 190), width=5)
        draw.rectangle([42, 42, sw - 42, sh - 42], outline=(255, 255, 255, 75), width=2)

    elif motif == "executive_waves":
        # Layered smooth sine curves for sleek corporate reporting
        xs = np.linspace(0, sw, 300)
        for layer_idx, (amp, freq, phase, alpha, col) in enumerate([
            (sh * 0.22, 1.3, 0.0, 55, (255, 255, 255)),
            (sh * 0.16, 1.8, 1.4, 95, acc_rgb),
            (sh * 0.11, 2.2, 2.6, 40, light_rgb),
        ]):
            ys = sh * (0.62 + layer_idx * 0.09) + amp * np.sin(freq * (xs / sw) * math.pi + phase)
            poly = [(float(x), float(y)) for x, y in zip(xs, ys)] + [(sw, sh), (0, sh)]
            draw.polygon(poly, fill=(col[0], col[1], col[2], alpha))
        draw.rectangle([0, sh - 16, sw, sh], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 255))

    elif motif == "academic_ribbon":
        # Clean diagonal faceted geometric shapes for university Malzamas
        draw.polygon([(0, 0), (int(sw * 0.42), 0), (int(sw * 0.28), sh), (0, sh)], fill=(255, 255, 255, 22))
        draw.polygon([(int(sw * 0.56), 0), (int(sw * 0.80), 0), (int(sw * 0.64), sh), (int(sw * 0.40), sh)], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 90))
        draw.polygon([(int(sw * 0.78), 0), (sw, 0), (sw, sh), (int(sw * 0.66), sh)], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 145))
        draw.polygon([(int(sw * 0.90), 0), (sw, 0), (sw, int(sh * 0.55))], fill=(180, 83, 9, 130))
        draw.rectangle([0, sh - 16, sw, sh], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 255))

    else:
        # minimal_architectural: Swiss architectural grid blocks & crisp hairline rules
        draw.rectangle([int(sw * 0.72), 0, sw, sh], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 110))
        draw.rectangle([int(sw * 0.72), int(sh * 0.55), int(sw * 0.88), sh], fill=(255, 255, 255, 38))
        draw.line([(int(sw * 0.08), int(sh * 0.30)), (int(sw * 0.66), int(sh * 0.30))], fill=(255, 255, 255, 110), width=4)
        draw.line([(int(sw * 0.08), int(sh * 0.70)), (int(sw * 0.50), int(sh * 0.70))], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 220), width=6)
        draw.rectangle([0, sh - 14, sw, sh], fill=(acc_rgb[0], acc_rgb[1], acc_rgb[2], 255))

    final = img.resize((w, h), Image.Resampling.LANCZOS).convert("RGB")
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    final.save(out_path, "PNG", optimize=True)
    return w, h


def render_radar_chart(spec: dict, out_path: str):
    """Publication-grade polar spider/radar chart with crisp radial rings & Arabic-shaped labels."""
    pal = get_palette(spec)
    data = spec.get("chartData") or {}
    labels = data.get("labels") or ["أ", "ب", "ج", "د", "هـ"]
    series = data.get("series") or [{"name": "الأداء", "values": [80, 90, 75, 85, 88]}]
    max_val = float(data.get("maxValue") or 100.0)
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1360))
    h_px = int(spec.get("heightPx", 920))

    n = max(3, len(labels))
    angles = np.linspace(0, 2 * np.pi, n, endpoint=False).tolist()
    angles += angles[:1]

    fig = plt.figure(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.patch.set_facecolor("#FFFFFF")
    ax = fig.add_subplot(111, polar=True)
    fig.subplots_adjust(left=0.14, right=0.86, top=0.65, bottom=0.14)
    ax.set_theta_offset(np.pi / 2)
    ax.set_theta_direction(-1)
    ax.set_facecolor("#FFFFFF")

    ax.set_xticks(angles[:-1])
    ax.set_xticklabels([wrap_arabic_lines(l, 16) for l in labels], fontproperties=get_mpl_font(9.5, bold=True), color=pal["textBody"])
    ax.tick_params(axis="x", pad=14)
    ticks = [max_val * f for f in (0.25, 0.5, 0.75, 1.0)]
    ax.set_ylim(0, max_val)
    ax.set_yticks(ticks)
    ax.set_yticklabels([f"{int(t)}" for t in ticks], fontproperties=get_mpl_font(7.8), color=pal["textMuted"])
    ax.set_rlabel_position(22)
    ax.grid(color=pal["borderSubtle"], linestyle="--", linewidth=0.8, alpha=0.8)
    ax.spines["polar"].set_color(pal["borderSubtle"])

    colors = make_series_colors(pal, len(series))
    for s_idx, s in enumerate(series):
        vals = [float(v) for v in s.get("values", [])[:n]]
        while len(vals) < n:
            vals.append(0.0)
        vals += vals[:1]
        c = s.get("colorHex") and hex_color(s["colorHex"]) or colors[s_idx]
        ax.plot(angles, vals, linewidth=2.4, color=c, marker="o", markersize=5.5, label=shape_text(s.get("name", "")))
        ax.fill(angles, vals, color=c, alpha=0.18)

    tx = 0.95 if is_rtl else 0.05
    ha = "right" if is_rtl else "left"
    if spec.get("title"):
        fig.text(tx, 0.955, shape_text(spec["title"]), fontproperties=get_mpl_font(14.5, bold=True), color=pal["primary"], ha=ha, va="top")
    if spec.get("subtitle"):
        fig.text(tx, 0.885, shape_text(spec["subtitle"]), fontproperties=get_mpl_font(9.8), color=pal["textMuted"], ha=ha, va="top")
    if spec.get("source"):
        fig.text(tx, 0.025, shape_text(spec["source"]), fontproperties=get_mpl_font(8.0), color=pal["textMuted"], ha=ha, va="bottom")

    if len(series) > 1:
        fig.legend(
            handles=ax.get_legend_handles_labels()[0],
            labels=ax.get_legend_handles_labels()[1],
            prop=get_mpl_font(9.2),
            frameon=False,
            ncol=min(3, len(series)),
            loc="upper center",
            bbox_to_anchor=(0.5, 0.83),
        )

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_matrix_2x2(spec: dict, out_path: str):
    """Strategic 2x2 quadrant matrix with tinted regions, center crosshair, and non-overlapping points."""
    pal = get_palette(spec)
    mdata = spec.get("matrixData") or {}
    x_lbl = mdata.get("xAxisLabel", "الجهد والتكلفة")
    y_lbl = mdata.get("yAxisLabel", "الأثر الاستراتيجي")
    quads = mdata.get("quadrants") or ["أولوية قصوى", "مشاريع استراتيجية", "تحسينات سريعة", "مؤجّل"]
    points = mdata.get("points") or []
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1480))
    h_px = int(spec.get("heightPx", 920))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.patch.set_facecolor("#FFFFFF")
    fig.subplots_adjust(left=0.11, right=0.94, top=0.76, bottom=0.19)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)

    # Tinted 4 quadrants: [topRight, topLeft, bottomRight, bottomLeft]
    ax.add_patch(Rectangle((50, 50), 50, 50, facecolor=lighten_hex(pal["accent"], 0.87), edgecolor="none", zorder=0))
    ax.add_patch(Rectangle((0, 50), 50, 50, facecolor=lighten_hex(pal["primary"], 0.90), edgecolor="none", zorder=0))
    ax.add_patch(Rectangle((50, 0), 50, 50, facecolor="#F8FAFC", edgecolor="none", zorder=0))
    ax.add_patch(Rectangle((0, 0), 50, 50, facecolor="#F1F5F9", edgecolor="none", zorder=0))

    ax.axvline(50, color=pal["primary"], linewidth=1.2, linestyle="--", alpha=0.65, zorder=1)
    ax.axhline(50, color=pal["primary"], linewidth=1.2, linestyle="--", alpha=0.65, zorder=1)
    for sp in ("top", "right", "bottom", "left"):
        ax.spines[sp].set_color(pal["borderSubtle"])
        ax.spines[sp].set_linewidth(1.0)

    q_fp = get_mpl_font(9.2, bold=True)
    ax.text(97, 96, shape_text(quads[0]), ha="right", va="top", fontproperties=q_fp, color=pal["accent"], alpha=0.95)
    ax.text(3, 96, shape_text(quads[1]), ha="left", va="top", fontproperties=q_fp, color=pal["primary"], alpha=0.95)
    ax.text(97, 4, shape_text(quads[2]), ha="right", va="bottom", fontproperties=q_fp, color=pal["textMuted"])
    ax.text(3, 4, shape_text(quads[3]), ha="left", va="bottom", fontproperties=q_fp, color=pal["textMuted"])

    colors = make_series_colors(pal, max(1, len(points)))
    pt_fp = get_mpl_font(8.8, bold=True)
    for i, pt in enumerate(points):
        px = float(pt.get("x", 50))
        py = float(pt.get("y", 50))
        c = hex_color(pt.get("colorHex"), colors[i])
        ax.scatter([px], [py], s=260, color=c, edgecolor="#FFFFFF", linewidth=2.0, zorder=4)
        dy = 6.2 if py < 80 else -7.5
        if i == 1:
            dy = -7.5 if dy > 0 else 6.2
        va = "bottom" if dy > 0 else "top"
        ha_pt = "center"
        if px > 82:
            ha_pt = "right"
        elif px < 18:
            ha_pt = "left"
        ax.text(px, py + dy, wrap_arabic_lines(pt.get("label", ""), 18), ha=ha_pt, va=va, fontproperties=pt_fp, color=pal["textBody"], zorder=5,
                bbox={"boxstyle": "round,pad=0.22", "facecolor": "#FFFFFF", "edgecolor": pal["borderSubtle"], "linewidth": 0.6, "alpha": 0.92})

    ax.set_xlabel(shape_text(x_lbl), fontproperties=get_mpl_font(10.0, bold=True), color=pal["primary"], labelpad=10)
    ax.set_ylabel(shape_text(y_lbl), fontproperties=get_mpl_font(10.0, bold=True), color=pal["primary"], labelpad=10)
    ax.set_xticks([0, 25, 50, 75, 100])
    ax.set_yticks([0, 25, 50, 75, 100])
    ax.tick_params(colors=pal["textMuted"], labelsize=8.0, length=0)

    tx = 0.94 if is_rtl else 0.06
    ha = "right" if is_rtl else "left"
    if spec.get("title"):
        fig.text(tx, 0.955, shape_text(spec["title"]), fontproperties=get_mpl_font(14.5, bold=True), color=pal["primary"], ha=ha, va="top")
    if spec.get("subtitle"):
        fig.text(tx, 0.885, shape_text(spec["subtitle"]), fontproperties=get_mpl_font(9.8), color=pal["textMuted"], ha=ha, va="top")
    if spec.get("source"):
        fig.text(tx, 0.015, shape_text(spec["source"]), fontproperties=get_mpl_font(8.0), color=pal["textMuted"], ha=ha, va="bottom")

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_timeline_graphic(spec: dict, out_path: str):
    """Horizontal alternating roadmap/timeline graphic with central spine & milestone nodes."""
    pal = get_palette(spec)
    steps = spec.get("steps") or []
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1600))
    h_px = int(spec.get("heightPx", 680))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.patch.set_facecolor("#FFFFFF")
    ax.set_facecolor("#FFFFFF")
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 44)
    ax.axis("off")
    fig.subplots_adjust(left=0.02, right=0.98, top=0.98, bottom=0.02)

    tx = 97 if is_rtl else 3
    ha = "right" if is_rtl else "left"
    if spec.get("title"):
        ax.text(tx, 41.2, shape_text(spec["title"]), fontproperties=get_mpl_font(15, bold=True), color=pal["primary"], ha=ha, va="top")
    if spec.get("subtitle"):
        ax.text(tx, 36.8, shape_text(spec["subtitle"]), fontproperties=get_mpl_font(9.8), color=pal["textMuted"], ha=ha, va="top")
    if spec.get("source"):
        ax.text(tx, 1.3, shape_text(spec["source"]), fontproperties=get_mpl_font(8.0), color=pal["textMuted"], ha=ha, va="bottom")

    spine_y = 19.8
    ax.plot([5, 95], [spine_y, spine_y], color=pal["borderSubtle"], linewidth=4.0, solid_capstyle="round", zorder=1)
    n = max(1, len(steps))
    xs = np.linspace(12, 88, n)
    if is_rtl:
        xs = xs[::-1]
    card_w = min(22.0, 82.0 / max(1, n) * 1.15)
    card_h = 10.6
    colors = make_series_colors(pal, n)

    for i, (st, cx) in enumerate(zip(steps, xs)):
        accent = hex_color(st.get("accentHex"), colors[i])
        is_top = (i % 2 == 0)
        card_y = spine_y + 3.2 if is_top else spine_y - 3.2 - card_h

        # Connector stem
        stem_end = card_y if is_top else (card_y + card_h)
        ax.plot([cx, cx], [spine_y, stem_end], color=accent, linewidth=2.0, zorder=2)

        # Milestone node
        ax.add_patch(Circle((cx, spine_y), radius=2.1, facecolor=accent, edgecolor="#FFFFFF", linewidth=2.0, zorder=4))
        ax.text(cx, spine_y, shape_text(str(st.get("badge") or f"M{i+1}")), ha="center", va="center", fontproperties=get_mpl_font(7.8, bold=True), color="#FFFFFF", zorder=5)

        # Card
        x0 = max(2.5, min(97.5 - card_w, cx - card_w / 2))
        ax.add_patch(FancyBboxPatch((x0, card_y), card_w, card_h, boxstyle="round,pad=0.2,rounding_size=1.0", facecolor=pal["surfaceLight"], edgecolor=accent, linewidth=1.1, zorder=3))
        ax.text(x0 + card_w / 2, card_y + card_h - 1.5, wrap_arabic_lines(st.get("title", ""), 18), ha="center", va="top", fontproperties=get_mpl_font(9.6, bold=True), color=pal["primary"], zorder=4, linespacing=1.25)
        if st.get("description"):
            ax.text(x0 + card_w / 2, card_y + 1.4, wrap_arabic_lines(st["description"], 22), ha="center", va="bottom", fontproperties=get_mpl_font(7.9), color=pal["textBody"], zorder=4, linespacing=1.32)

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def render_grouped_comparison(spec: dict, out_path: str):
    """Horizontal Dumbbell Before-vs-After Delta chart with delta pills."""
    pal = get_palette(spec)
    cdata = spec.get("comparisonData") or {}
    labels = cdata.get("labels") or ["أ", "ب", "ج"]
    b_name = cdata.get("beforeName", "قبل")
    a_name = cdata.get("afterName", "بعد")
    b_vals = [float(v) for v in (cdata.get("beforeValues") or [40, 50, 55])]
    a_vals = [float(v) for v in (cdata.get("afterValues") or [80, 88, 92])]
    unit = cdata.get("unit", "%")
    is_rtl = spec.get("direction", "rtl") == "rtl"
    dpi = int(spec.get("dpi", 220))
    w_px = int(spec.get("widthPx", 1500))
    h_px = int(spec.get("heightPx", 760))

    fig, ax = plt.subplots(figsize=(w_px / dpi, h_px / dpi), dpi=dpi)
    fig.patch.set_facecolor("#FFFFFF")
    ax.set_facecolor("#FFFFFF")
    fig.subplots_adjust(left=0.22, right=0.86, top=0.69, bottom=0.18)

    for sp in ("top", "right", "left"):
        ax.spines[sp].set_visible(False)
    ax.spines["bottom"].set_color(pal["borderSubtle"])

    n = len(labels)
    y = np.arange(n)[::-1]
    all_v = b_vals + a_vals
    hi = max(all_v) if all_v else 100.0
    ax.set_xlim(0, hi * 1.18)
    ax.set_ylim(-0.72, n - 0.35)

    for yi, bv, av in zip(y, b_vals, a_vals):
        ax.plot([bv, av], [yi, yi], color=pal["borderSubtle"], linewidth=4.2, solid_capstyle="round", zorder=2)
        ax.scatter([bv], [yi], s=140, color="#64748B", edgecolor="#FFFFFF", linewidth=1.6, zorder=4)
        ax.scatter([av], [yi], s=165, color=pal["primary"], edgecolor="#FFFFFF", linewidth=1.6, zorder=5)
        ax.text(bv, yi - 0.24, f"{int(bv) if bv.is_integer() else bv}{unit}", ha="center", va="top", fontproperties=get_mpl_font(8.2), color="#64748B")
        ax.text(av, yi + 0.24, f"{int(av) if av.is_integer() else av}{unit}", ha="center", va="bottom", fontproperties=get_mpl_font(8.6, bold=True), color=pal["primary"])
        delta = av - bv
        sign = "+" if delta >= 0 else ""
        d_txt = f"{sign}{int(delta) if delta.is_integer() else round(delta, 1)}{unit}"
        d_col = pal["accent"] if delta >= 0 else "#B91C1C"
        ax.text(hi * 1.10, yi, d_txt, ha="center", va="center", fontproperties=get_mpl_font(8.8, bold=True), color="#FFFFFF",
                bbox={"boxstyle": "round,pad=0.28", "facecolor": d_col, "edgecolor": "none"})

    # Legend proxies
    ax.scatter([], [], s=110, color="#64748B", label=shape_text(b_name))
    ax.scatter([], [], s=125, color=pal["primary"], label=shape_text(a_name))
    ax.legend(prop=get_mpl_font(9.5), frameon=False, ncol=2, loc="upper center", bbox_to_anchor=(0.5, 1.24))

    ax.set_yticks(y)
    ax.set_yticklabels([wrap_arabic_lines(l, 22) for l in labels], fontproperties=get_mpl_font(9.6, bold=True), color=pal["textBody"])
    ax.xaxis.grid(True, linestyle="--", alpha=0.4, color=pal["borderSubtle"], zorder=0)
    ax.tick_params(axis="both", length=0, colors=pal["textMuted"])

    tx = 0.94 if is_rtl else 0.04
    ha = "right" if is_rtl else "left"
    if spec.get("title"):
        fig.text(tx, 0.955, shape_text(spec["title"]), fontproperties=get_mpl_font(14.5, bold=True), color=pal["primary"], ha=ha, va="top")
    if spec.get("subtitle"):
        fig.text(tx, 0.880, shape_text(spec["subtitle"]), fontproperties=get_mpl_font(9.8), color=pal["textMuted"], ha=ha, va="top")
    if spec.get("source"):
        fig.text(tx, 0.028, shape_text(spec["source"]), fontproperties=get_mpl_font(8.0), color=pal["textMuted"], ha=ha, va="bottom")

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    fig.savefig(out_path, dpi=dpi, facecolor="#FFFFFF")
    plt.close(fig)
    return w_px, h_px


def main():
    if len(sys.argv) > 1 and os.path.isfile(sys.argv[1]):
        with open(sys.argv[1], "r", encoding="utf-8") as f:
            spec = json.load(f)
    else:
        raw = sys.stdin.read()
        spec = json.loads(raw)

    visual_type = spec.get("visualType")
    out_path = spec.get("outputImagePath")
    if not visual_type or not out_path:
        raise ValueError("Both 'visualType' and 'outputImagePath' are required.")

    dispatch = {
        "bar_chart": render_bar_chart,
        "line_chart": render_line_chart,
        "donut_chart": render_donut_chart,
        "radar_chart": render_radar_chart,
        "matrix_2x2": render_matrix_2x2,
        "timeline_graphic": render_timeline_graphic,
        "grouped_comparison": render_grouped_comparison,
        "process_flow": render_process_flow,
        "architecture_diagram": render_architecture_diagram,
        "cover_banner": render_cover_banner,
    }
    fn = dispatch.get(visual_type)
    if not fn:
        raise ValueError(f"Unsupported visualType: {visual_type}")

    w_px, h_px = fn(spec, out_path)
    actual_w, actual_h = w_px, h_px
    try:
        with Image.open(out_path) as im:
            actual_w, actual_h = im.size
    except Exception:
        pass

    print(
        json.dumps(
            {
                "status": "ok",
                "visualType": visual_type,
                "outputPath": os.path.abspath(out_path),
                "widthPx": actual_w,
                "heightPx": actual_h,
                "fontUsed": find_arabic_font_path(bold=False) or "default",
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"status": "error", "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        sys.exit(1)
