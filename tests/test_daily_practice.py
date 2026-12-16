"""JoyWithIn regression suite: static checks always run; browser checks run if installed."""
import json
import os
import re
import shutil
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from html import unescape

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "gita-collection.json").read_text())
COLLECTIONS = ("affirmations.html", "reflections.html", "bhagavad-gita.html")
PAGES = ("index.html", "reconnect.html", "body.html", "breath.html", "mind.html",
         "emotions.html", "emotions-release.html", "intellect.html", "self.html",
         "journal.html", "journey.html", "personal-affirmations.html",
         "data-privacy.html", "about.html", "why-affirmations.html",
         *COLLECTIONS)

class Content(unittest.TestCase):
    def test_original_gita_collection(self):
        self.assertEqual(len(DATA), 18)
        self.assertEqual(len({row["id"] for row in DATA}), 18)
        for page in COLLECTIONS:
            content = (ROOT / page).read_text()
            for row in DATA:
                self.assertIn('id="' + row["id"] + '"', content)
                self.assertIn(row["source"], content)
                self.assertIn(row["title"], content)
                if page != "reflections.html":
                    self.assertIn(row["affirmation"], content)
                if page != "affirmations.html":
                    self.assertIn(row["question"], content)
                if page == "bhagavad-gita.html":
                    self.assertIn(row["verse"], content)
                    self.assertIn(row["meaning"], content)
            self.assertEqual(content.count('class="jw-card" id='), 18)

    def test_consistent_navigation_and_no_day_based_practice(self):
        nav = None
        for page in PAGES:
            content = (ROOT / page).read_text()
            match = re.search(r'<nav class="site-nav jw-global-nav".*?</nav>', content, re.S)
            self.assertIsNotNone(match, page)
            links = re.findall(r'href="([^"]+)"', match.group())
            if nav is None:
                nav = links
            self.assertEqual(links, nav, page)
            self.assertIn('joywithin-collection.css', content, page)
            # Ignore old CSS or JS comments; visible markup must not advertise day challenges.
            visible = re.sub(r'<(?:style|script)\b[^>]*>.*?</(?:style|script)>', '', content, flags=re.S)
            self.assertNotRegex(visible, r'(?i)\b(?:21|7|30)[- ]day journey\b')
            self.assertIn('data-privacy.html', content)

    def test_links_between_same_theme(self):
        for page in COLLECTIONS:
            content = (ROOT / page).read_text()
            for other in COLLECTIONS:
                if other == page:
                    continue
                for row in DATA:
                    self.assertIn(other + '#' + row['id'], content)

    def test_journal_uses_old_reflection_ids(self):
        legacy = (ROOT / 'daily-reflections.js').read_text()
        reflections = (ROOT / 'reflections.html').read_text()
        for row in DATA:
            self.assertIn(unescape(row['question']).replace('"','\\"'), legacy)
            n = 2166136261
            for char in 'Bhagavad Gītā|' + unescape(row['question']):
                n = ((n ^ ord(char)) * 16777619) & 0xffffffff
            digits='0123456789abcdefghijklmnopqrstuvwxyz'; suffix=''
            while n:
                n, rem=divmod(n,36); suffix=digits[rem]+suffix
            self.assertIn('data-note-id="journal-theme-'+suffix+'"',reflections)

class SilentHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

class Browser(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            raise unittest.SkipTest('Playwright not installed')
        cls.p = sync_playwright().start()
        try:
            cls.browser = cls.p.chromium.launch()
        except Exception:
            cls.p.stop()
            raise unittest.SkipTest('Chromium browser unavailable; install with playwright install chromium')
        cls.server=ThreadingHTTPServer(('127.0.0.1',0),partial(SilentHandler,directory=str(ROOT)))
        threading.Thread(target=cls.server.serve_forever,daemon=True).start()
        cls.base=f'http://127.0.0.1:{cls.server.server_port}/'

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.server.shutdown()
        cls.p.stop()

    def test_desktop_and_mobile_paths(self):
        for width in (1440,390):
            with self.subTest(width=width):
                page=self.browser.new_page(viewport={'width':width,'height':900},accept_downloads=True)
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.on('dialog',lambda dialog: dialog.accept())
                for path in PAGES:
                    page.goto(self.base+path)
                    self.assertEqual(page.locator('.jw-global-nav').count(),1,path)
                    self.assertFalse(page.evaluate('document.documentElement.scrollWidth>innerWidth+1'),path)
                    self.assertFalse(errors, (path, errors))
                page.goto(self.base+'affirmations.html')
                self.assertEqual(page.locator('.jw-card:visible').count(),18)
                page.locator('#jw-search').fill('purposeful action')
                self.assertEqual(page.locator('.jw-card:visible').count(),1)
                page.locator('#purposeful-action a').first.click()
                page.wait_for_url('**/reflections.html#purposeful-action')
                self.assertTrue(page.locator('#purposeful-action details').evaluate('e=>e.open'))
                page.locator('#write-purposeful-action').fill('Testing reflection')
                page.locator('#purposeful-action [data-save]').click()
                self.assertIn('Testing reflection',page.locator('#purposeful-action .jw-saved').inner_text())
                page.goto(self.base+'journal.html')
                self.assertIn('Testing reflection',page.locator('#drSaved').inner_text())
                page.goto(self.base+'personal-affirmations.html')
                page.locator('#pa-text').fill('A meaningful step.')
                page.locator('[data-pa-save]').click()
                self.assertIn('A meaningful step.',page.locator('[data-pa-items]').inner_text())
                page.goto(self.base+'emotions-release.html#release')
                prior=page.evaluate('localStorage.getItem("innerDivineNotesV1")')
                page.locator('#emReflection').fill('An emotion to release.')
                page.locator('#emFlush').click()
                self.assertEqual(page.locator('#emReflection').input_value(),'')
                self.assertEqual(page.evaluate('localStorage.getItem("innerDivineNotesV1")'),prior)
                self.assertFalse(errors,errors)
                page.close()

if __name__=='__main__': unittest.main()
