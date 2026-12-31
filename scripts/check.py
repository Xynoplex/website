"""Check local references and compare listings with the canonical directory."""
import argparse
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.refs = set()
        self.repositories = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if "id" in attr:
            if attr["id"] in self.ids:
                self.errors.append("Duplicate id " + attr["id"])
            self.ids.add(attr["id"])
        for key in ("href", "src"):
            if key in attr:
                self.refs.add(attr[key])
        for key in ("aria-labelledby", "data-dialog"):
            if key in attr:
                self.refs.add("#" + attr[key])
        if tag == "a" and "primary" in attr.get("class", "").split() and "data-dialog" in attr:
            self.repositories.append(attr["href"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Path to knowledge-bases/README.md")
    args = parser.parse_args()
    page = Page()
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    page.feed(html)
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    page.refs.update(re.findall(r'url\("([^"]+)"\)', css))
    for ref in sorted(page.refs):
        if ref.startswith("#"):
            if ref[1:] not in page.ids:
                page.errors.append("Missing target " + ref)
        elif not ref.startswith("https://") and not (ROOT / ref).is_file():
            page.errors.append("Missing file " + ref)
    if not page.repositories or len(set(page.repositories)) != len(page.repositories):
        page.errors.append("Expected one unique repository per collection")
    if args.directory:
        directory = args.directory.read_text(encoding="utf-8")
        listings = re.findall(r"^## \[([^\]]+)\]\((https://[^)]+)\)", directory, re.M)
        expected = {url for title, url in listings}
        for url in sorted(expected.symmetric_difference(page.repositories)):
            page.errors.append("Directory and site disagree on " + url)
        for command in re.findall(r"^(?:git clone |cd |xynoros ).+$", directory, re.M):
            if command not in html:
                page.errors.append("Missing directory command " + command)
    if page.errors:
        raise SystemExit("\n".join(page.errors))
    print(f"Checked local references and {len(page.repositories)} collection(s).")


if __name__ == "__main__":
    main()
