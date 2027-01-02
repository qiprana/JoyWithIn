"""Static navigation and link checks for Samyama, including legacy content pages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import unittest
ROOT=Path(__file__).resolve().parents[1]
class Document(HTMLParser):
    def __init__(self, path):
        super().__init__();self.path=path; self.ids=set(); self.hrefs=[]; self.n=0; self.marks=0; self.nav=[]; self.footer=[];self.kind=None
        self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id'in a:self.ids.add(a['id'])
        if tag=='nav':
            if 'jw-primary-nav' in a.get('class','').split(): self.n+=1;self.kind='nav'
            elif 'jw-footer-nav' in a.get('class','').split(): self.kind='footer'
        if 'samyama-mark' in a.get('class','').split():self.marks+=1
        if tag=='a' and 'href'in a:
            self.hrefs.append(a['href'])
            if self.kind=='nav':self.nav.append(a['href'])
            if self.kind=='footer':self.footer.append(a['href'])
    def handle_endtag(self,tag):
        if tag=='nav':self.kind=None
class HubTests(unittest.TestCase):
    def test_hubs_and_shared_shell(self):
        pages=[Document(p) for p in ROOT.glob('*.html')]
        expected=['index.html','wisdom.html','explore.html','practice.html','reflections.html#journal']
        for d in pages:
            if not d.n:continue # redirect pages
            with self.subTest(page=d.path.name):
                self.assertEqual(d.n,1);self.assertEqual(d.marks,1)
                self.assertEqual(d.nav[1:],['today.html','my-journey.html','wisdom.html','about.html']) if d.path.name in ('index.html','wisdom.html','wisdom-learning.html') else self.assertEqual(d.nav[1:6],expected)
                for p in ['about.html','inspiration.html','how-to-use.html','acknowledgements.html']:self.assertIn(p,d.footer)
                self.assertIn('samyama.css?v=20261230editorial',d.path.read_text())
    def test_new_local_links(self):
        pages=['index.html','wisdom.html','explore.html','practice.html','wisdom-topics.html','wisdom-learning.html','wisdom-decks.html','today.html','guided-practice.html','about.html','inspiration.html','how-to-use.html']
        dynamic={'reflections.html','affirmations.html','my-journey.html','wisdom-decks.html'}
        for name in pages:
            d=Document(ROOT/name)
            for href in d.hrefs:
                u=urlsplit(href)
                if u.scheme or u.netloc:continue
                target=ROOT/(u.path or name)
                self.assertTrue(target.is_file(),(name,href))
                if u.fragment and target.name not in dynamic:
                    self.assertIn(u.fragment,Document(target).ids,(name,href))
    def test_reflect_and_new_sections(self):
        for name in ('index.html','practice.html','explore.html','about.html'):
            d=Document(ROOT/name)
            self.assertIn('today.html' if name=='index.html' else 'reflections.html#journal', d.nav)
            self.assertIn('about.html#aatmikjoy',d.hrefs)
        self.assertIn('today.html',Document(ROOT/'wisdom.html').nav)
        self.assertIn('my-journey.html',Document(ROOT/'wisdom.html').nav)
        self.assertIn('reflections.html#wisdom-gratitude',Document(ROOT/'practice.html').hrefs)
        self.assertIn('reflections.html#wisdom-archetypes',Document(ROOT/'explore.html').hrefs)
        self.assertIn('aatmikjoy',Document(ROOT/'about.html').ids)
        self.assertTrue({'jwJournalText','jwJournalSave','jwJournalRelease','wisdomFoundationSelect','wisdomRecordSelect','wisdomReader'}<=Document(ROOT/'reflections.html').ids)
    def test_daily_home_entry_points(self):
        d=Document(ROOT/'index.html')
        self.assertEqual(d.path.read_text().count('class="sy-arrival-card"'),3)
        self.assertEqual(d.path.read_text().count('class="sy-resource"'),3)
        for href in ('reflections.html#nourish-awareness/return','explore.html','reflections.html#journal','wisdom.html','affirmations.html#explore','reflections.html#wisdom-gratitude'):
            self.assertIn(href,d.hrefs)
        self.assertNotIn('class="jw-foundation-card"',d.path.read_text())
    def test_editorial_home_hero(self):
        d=Document(ROOT/'index.html')
        source=d.path.read_text()
        self.assertIn('main-content',d.ids)
        self.assertIn('daily-start',d.ids)
        self.assertIn('#daily-start',d.hrefs)
        self.assertIn('today.html',d.hrefs)
        self.assertIn('how-to-use.html',d.hrefs)
        self.assertIn('src="assets/samyama-morning.webp"',source)
        self.assertTrue((ROOT/'assets/samyama-morning.webp').is_file())
        self.assertIn('alt="A journal, pen and lamp in a quiet sunlit space"',source)
    def test_teaching_and_practice_targets(self):
        d=Document(ROOT/'wisdom-topics.html')
        self.assertTrue({'sankhya','nature','parts','compassion','rain'}<=d.ids)
        d=Document(ROOT/'guided-practice.html')
        self.assertTrue({'sankhya','nature','rain','compassion','relationships'}<=d.ids)
        self.assertEqual(5,d.path.read_text().count('data-save'))
if __name__=='__main__':unittest.main()
