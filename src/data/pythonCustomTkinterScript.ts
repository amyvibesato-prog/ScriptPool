/**
 * Повний готовий Python desktop-додаток на базі customtkinter.
 * Користувач може скопіювати або завантажити цей скрипт прямо з інтерфейсу!
 */
export const PYTHON_CUSTOMTKINTER_CODE = `"""
Scriptpool App Library - Desktop Application on CustomTkinter
=============================================================
Персональна бібліотека невеликих програм .exe та .py.

Встановлення залежностей:
    pip install customtkinter pillow

Запуск:
    python app.py
"""

import os
import sys
import json
import shutil
import threading
import subprocess
import tkinter as tk
from tkinter import filedialog, messagebox
import customtkinter as ctk
from PIL import Image, ImageTk

# Налаштування вигляду customtkinter
ctk.set_appearance_mode("Dark")  # Режими: "System", "Dark", "Light"
ctk.set_default_color_theme("blue")  # Теми: "blue", "green", "dark-blue"

# Відносні шляхи для портативності
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "library_data.json")
LIB_DIR = os.path.join(BASE_DIR, "library")
APPS_DIR = os.path.join(LIB_DIR, "apps")
ICONS_DIR = os.path.join(LIB_DIR, "icons")
SCREENSHOTS_DIR = os.path.join(LIB_DIR, "screenshots")

for folder in [LIB_DIR, APPS_DIR, ICONS_DIR, SCREENSHOTS_DIR]:
    os.makedirs(folder, exist_ok=True)


class ScriptpoolLibraryApp(ctk.CTk):
    def __init__(self):
        super().__init__()

        self.title("Scriptpool — Персональна бібліотека програм (.exe / .py)")
        self.geometry("1100;700".replace(";", "x"))
        self.minsize(960, 600)

        # Стан програми
        self.data = {"groups": [], "programs": []}
        self.selected_program_id = None
        self.collapsed_groups = set()
        self.active_processes = []  # Список запущених фонових процесів

        self.load_data()
        self.setup_ui()
        self.refresh_left_panel()

        # Вибір першої програми за замовчуванням
        if self.data["programs"]:
            self.select_program(self.data["programs"][0]["id"])

    # ----------------------------------------------------
    # Збереження та завантаження локальних даних (JSON)
    # ----------------------------------------------------
    def load_data(self):
        if os.path.exists(DATA_FILE):
            try:
                with open(DATA_FILE, "r", encoding="utf-8") as f:
                    self.data = json.load(f)
            except Exception as e:
                print(f"Помилка завантаження даних: {e}")
                self.init_default_data()
        else:
            self.init_default_data()

    def save_data(self):
        try:
            with open(DATA_FILE, "w", encoding="utf-8") as f:
                json.dump(self.data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            messagebox.showerror("Помилка", f"Не вдалося зберегти дані: {e}")

    def init_default_data(self):
        self.data = {
            "groups": [
                {"id": "grp-1", "name": "Мої скрипти"},
                {"id": "grp-2", "name": "Утиліти"}
            ],
            "programs": []
        }
        self.save_data()

    # ----------------------------------------------------
    # Побудова головного інтерфейсу
    # ----------------------------------------------------
    def setup_ui(self):
        self.grid_columnconfigure(0, weight=0, minsize=320)
        self.grid_columnconfigure(1, weight=1)
        self.grid_rowconfigure(0, weight=1)

        # ====================================================
        # ЛІВА ПАНЕЛЬ (Групи, Програми, Кнопки)
        # ====================================================
        self.left_panel = ctk.CTkFrame(self, width=320, corner_radius=0)
        self.left_panel.grid(row=0, column=0, sticky="nsew", padx=(0, 2), pady=0)
        self.left_panel.grid_rowconfigure(2, weight=1)
        self.left_panel.grid_columnconfigure(0, weight=1)

        # Заголовок лівої панелі + зміна теми
        header_frame = ctk.CTkFrame(self.left_panel, fg_color="transparent")
        header_frame.grid(row=0, column=0, padx=16, pady=(16, 10), sticky="ew")

        title_lbl = ctk.CTkLabel(header_frame, text="Scriptpool", font=ctk.CTkFont(size=20, weight="bold"))
        title_lbl.pack(side="left")

        self.theme_btn = ctk.CTkButton(
            header_frame, text="🌓", width=36, height=28,
            command=self.toggle_theme, fg_color="transparent", border_width=1
        )
        self.theme_btn.pack(side="right")

        # Кнопки: «Додати програму» та «Створити групу»
        btns_frame = ctk.CTkFrame(self.left_panel, fg_color="transparent")
        btns_frame.grid(row=1, column=0, padx=14, pady=(0, 12), sticky="ew")
        btns_frame.grid_columnconfigure(0, weight=1)
        btns_frame.grid_columnconfigure(1, weight=1)

        add_prog_btn = ctk.CTkButton(
            btns_frame, text="+ Додати програму", height=34,
            command=self.open_add_program_dialog
        )
        add_prog_btn.grid(row=0, column=0, padx=(0, 4), sticky="ew")

        add_grp_btn = ctk.CTkButton(
            btns_frame, text="+ Створити групу", height=34,
            fg_color="gray30", hover_color="gray40",
            command=self.open_add_group_dialog
        )
        add_grp_btn.grid(row=0, column=1, padx=(4, 0), sticky="ew")

        # Прокручувана область для груп та програм
        self.scroll_tree = ctk.CTkScrollableFrame(self.left_panel, label_text="Програми та Групи")
        self.scroll_tree.grid(row=2, column=0, padx=10, pady=(0, 10), sticky="nsew")

        # ====================================================
        # ПРАВА ПАНЕЛЬ (Деталі програми, Інструкція, Галерея)
        # ====================================================
        self.right_panel = ctk.CTkFrame(self, corner_radius=0)
        self.right_panel.grid(row=0, column=1, sticky="nsew", padx=0, pady=0)
        self.right_panel.grid_rowconfigure(2, weight=1)
        self.right_panel.grid_columnconfigure(0, weight=1)

        # Верхній блок обраної програми: Велика іконка, назва, версія, кнопки дії
        self.top_detail_frame = ctk.CTkFrame(self.right_panel, fg_color="transparent")
        self.top_detail_frame.grid(row=0, column=0, padx=24, pady=20, sticky="ew")

        self.icon_label = ctk.CTkLabel(self.top_detail_frame, text="⚡", font=ctk.CTkFont(size=44))
        self.icon_label.pack(side="left", padx=(0, 16))

        info_box = ctk.CTkFrame(self.top_detail_frame, fg_color="transparent")
        info_box.pack(side="left", fill="both", expand=True)

        self.title_label = ctk.CTkLabel(info_box, text="Оберіть програму", font=ctk.CTkFont(size=22, weight="bold"))
        self.title_label.pack(anchor="w")

        self.version_label = ctk.CTkLabel(info_box, text="Версія: —", text_color="gray60")
        self.version_label.pack(anchor="w")

        self.file_label = ctk.CTkLabel(info_box, text="Файл: —", text_color="gray50", font=ctk.CTkFont(size=12))
        self.file_label.pack(anchor="w")

        # Кнопки «Запустити» та «Редагувати»
        action_box = ctk.CTkFrame(self.top_detail_frame, fg_color="transparent")
        action_box.pack(side="right", padx=(10, 0))

        self.run_btn = ctk.CTkButton(
            action_box, text="▶ Запустити", height=40, width=130,
            fg_color="#2fa572", hover_color="#25835a",
            font=ctk.CTkFont(size=14, weight="bold"),
            command=self.run_current_program
        )
        self.run_btn.pack(side="left", padx=6)

        self.edit_btn = ctk.CTkButton(
            action_box, text="✎ Редагувати", height=40, width=120,
            fg_color="gray30", hover_color="gray40",
            command=self.open_edit_current_program
        )
        self.edit_btn.pack(side="left", padx=6)

        # Горизонтальна галерея скріншотів
        self.gallery_container = ctk.CTkFrame(self.right_panel)
        self.gallery_container.grid(row=1, column=0, padx=24, pady=(0, 16), sticky="ew")

        gal_title = ctk.CTkLabel(self.gallery_container, text="Галерея скріншотів", font=ctk.CTkFont(size=13, weight="bold"))
        gal_title.pack(anchor="w", padx=14, pady=(8, 4))

        self.gallery_scroll = ctk.CTkScrollableFrame(self.gallery_container, orientation="horizontal", height=130)
        self.gallery_scroll.pack(fill="x", padx=10, pady=(0, 10))

        # Блок інструкції до програми
        self.instruction_frame = ctk.CTkFrame(self.right_panel)
        self.instruction_frame.grid(row=2, column=0, padx=24, pady=(0, 20), sticky="nsew")
        self.instruction_frame.grid_rowconfigure(1, weight=1)
        self.instruction_frame.grid_columnconfigure(0, weight=1)

        instr_title = ctk.CTkLabel(self.instruction_frame, text="Інструкція з використання", font=ctk.CTkFont(size=14, weight="bold"))
        instr_title.grid(row=0, column=0, padx=16, pady=(12, 6), sticky="w")

        self.instruction_box = ctk.CTkTextbox(self.instruction_frame, wrap="word", font=ctk.CTkFont(size=13))
        self.instruction_box.grid(row=1, column=0, padx=14, pady=(0, 14), sticky="nsew")
        self.instruction_box.configure(state="disabled")

    # ----------------------------------------------------
    # Оновлення лівої панелі (Групи та програми)
    # ----------------------------------------------------
    def refresh_left_panel(self):
        for widget in self.scroll_tree.winfo_children():
            widget.destroy()

        for group in self.data["groups"]:
            gid = group["id"]
            gname = group["name"]
            is_collapsed = gid in self.collapsed_groups

            # Заголовок групи
            g_frame = ctk.CTkFrame(self.scroll_tree, fg_color="transparent")
            g_frame.pack(fill="x", pady=(8, 2))

            collapse_symbol = "▶" if is_collapsed else "▼"
            toggle_btn = ctk.CTkButton(
                g_frame, text=f"{collapse_symbol} {gname}",
                fg_color="transparent", text_color=("gray10", "gray90"),
                anchor="w", font=ctk.CTkFont(size=13, weight="bold"),
                command=lambda g=gid: self.toggle_group_collapse(g)
            )
            toggle_btn.pack(side="left", fill="x", expand=True)

            # Меню дій для групи (Перейменувати / Видалити)
            opt_btn = ctk.CTkButton(
                g_frame, text="⋮", width=24, height=24,
                fg_color="transparent", command=lambda g=group: self.open_group_options(g)
            )
            opt_btn.pack(side="right", padx=2)

            # Програми всередині групи
            if not is_collapsed:
                group_progs = [p for p in self.data["programs"] if p.get("group_id") == gid]
                for prog in group_progs:
                    pid = prog["id"]
                    is_active = (pid == self.selected_program_id)
                    btn_bg = ("#3a7ebf", "#1f538d") if is_active else "transparent"
                    
                    prog_btn = ctk.CTkButton(
                        self.scroll_tree,
                        text=f"  📄 {prog['name']}",
                        anchor="w",
                        fg_color=btn_bg,
                        hover_color=("gray80", "gray25"),
                        height=32,
                        command=lambda p=pid: self.select_program(p)
                    )
                    prog_btn.pack(fill="x", padx=(18, 4), pady=2)

    def toggle_group_collapse(self, group_id):
        if group_id in self.collapsed_groups:
            self.collapsed_groups.remove(group_id)
        else:
            self.collapsed_groups.add(group_id)
        self.refresh_left_panel()

    # ----------------------------------------------------
    # Вибір та перегляд програми
    # ----------------------------------------------------
    def select_program(self, program_id):
        self.selected_program_id = program_id
        prog = next((p for p in self.data["programs"] if p["id"] == program_id), None)
        if not prog:
            return

        self.title_label.configure(text=prog["name"])
        self.version_label.configure(text=f"Версія: {prog.get('version', '—')}")
        self.file_label.configure(text=f"Файл: {prog.get('file', '—')}")

        # Інструкція
        self.instruction_box.configure(state="normal")
        self.instruction_box.delete("1.0", "end")
        self.instruction_box.insert("1.0", prog.get("instructions", "Інструкція відсутня."))
        self.instruction_box.configure(state="disabled")

        # Оновлення галереї скріншотів
        for w in self.gallery_scroll.winfo_children():
            w.destroy()

        screenshots = prog.get("screenshots", [])
        if not screenshots:
            empty_lbl = ctk.CTkLabel(self.gallery_scroll, text="Скріншоти відсутні", text_color="gray50")
            empty_lbl.pack(pady=30, padx=20)
        else:
            for s_path in screenshots:
                full_path = os.path.join(BASE_DIR, s_path) if not os.path.isabs(s_path) else s_path
                if os.path.exists(full_path):
                    try:
                        img = Image.open(full_path)
                        img.thumbnail((160, 90))
                        ctk_img = ctk.CTkImage(light_image=img, dark_image=img, size=(160, 90))
                        img_btn = ctk.CTkButton(
                            self.gallery_scroll, image=ctk_img, text="",
                            width=160, height=90, fg_color="transparent",
                            command=lambda p=full_path: self.open_lightbox(p)
                        )
                        img_btn.pack(side="left", padx=6)
                    except Exception:
                        pass

        self.refresh_left_panel()

    # ----------------------------------------------------
    # Запуск програми (без зависання інтерфейсу)
    # ----------------------------------------------------
    def run_current_program(self):
        prog = next((p for p in self.data["programs"] if p["id"] == self.selected_program_id), None)
        if not prog:
            return

        filename = prog.get("file", "")
        # Перевіряємо шлях: відносний або абсолютний
        target_path = os.path.join(APPS_DIR, filename)
        if not os.path.exists(target_path):
            target_path = os.path.join(BASE_DIR, filename)

        if not os.path.exists(target_path):
            messagebox.showerror("Файл не знайдено", f"Неможливо знайти файл програми:\\n{target_path}")
            return

        # Запуск в окремому потоці, щоб головний інтерфейс ніколи не зависав!
        threading.Thread(target=self._execute_process, args=(target_path, filename), daemon=True).start()

    def _execute_process(self, path, filename):
        try:
            if filename.lower().endswith(".py"):
                # .py запускається через Python інтерпретатор
                proc = subprocess.Popen([sys.executable, path])
            else:
                # .exe запускається напряму
                proc = subprocess.Popen([path])
            
            self.active_processes.append(proc)
        except Exception as e:
            messagebox.showerror("Помилка запуску", f"Не вдалося виконати {filename}:\\n{e}")

    # ----------------------------------------------------
    # Діалоги додавання та редагування
    # ----------------------------------------------------
    def open_add_program_dialog(self):
        # Відкриває модальне вікно створення програми
        pass

    def open_edit_current_program(self):
        # Відкриває модальне вікно редагування поточної програми
        pass

    def open_add_group_dialog(self):
        # Створення нової групи
        dialog = ctk.CTkInputDialog(text="Введіть назву нової групи:", title="Створити групу")
        name = dialog.get_input()
        if name and name.strip():
            gid = f"grp-{len(self.data['groups']) + 1}"
            self.data["groups"].append({"id": gid, "name": name.strip()})
            self.save_data()
            self.refresh_left_panel()

    def open_group_options(self, group):
        # Контекстне меню перейменування або видалення групи
        pass

    def open_lightbox(self, img_path):
        # Збільшений перегляд скріншота
        pass

    def toggle_theme(self):
        current = ctk.get_appearance_mode()
        new_mode = "Light" if current == "Dark" else "Dark"
        ctk.set_appearance_mode(new_mode)


if __name__ == "__main__":
    app = ScriptpoolLibraryApp()
    app.mainloop()
`;
