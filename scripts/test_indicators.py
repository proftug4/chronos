"""CHR-01 browser regression. Start a local server before running.

Usage: python scripts/test_indicators.py [URL]
Set CHROMIUM_PATH to a compatible Chromium executable if necessary.
"""
import json
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8042/'
browser_path = os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium')
root = Path(__file__).resolve().parent.parent
climate = json.loads((root / 'climate.json').read_text())
paleo = json.loads((root / 'phanda.json').read_text())


def selected(page, series):
    old = page.locator('#panel select').element_handle()
    if page.locator('#panel select').input_value() != str(series):
        page.select_option('#panel select', str(series))
        page.wait_for_function('(old) => !old.isConnected', arg=old)
    expect(page.locator('#panel select')).to_have_value(str(series))


def expected_measurement(page, series, row, en):
    col = series if series < 4 else (4 if series == 4 else 7)
    suffix = ['',' °C',' ppm',' mm',' °C',' ppm'][series]
    # Compare the unchanged source data independently with the rendered data,
    # formatting only the numeric string as required for PT/EN.
    fmt = lambda n: page.evaluate('([number, lang]) => number.toLocaleString(lang, {maximumFractionDigits: 6})', [0 if n == 0 else n, 'en-GB' if en else 'pt-PT'])
    result = fmt(row[col]) + suffix
    if series >= 4:
        result += ' (' + fmt(row[col - 1]) + ' – ' + fmt(row[col + 1]) + ')'
    return result


def graph(page, expected_series, expected_text=None):
    expect(page.locator('#plot')).to_be_visible()
    expect(page.locator('#panel select')).to_have_value(str(expected_series))
    # Check the graph, not just the selector: the original defect left hundreds
    # of invalid SVG coordinates while the default option appeared selected.
    plot = page.locator('#plot').inner_html()
    assert 'NaN' not in plot and 'undefined' not in plot, 'Invalid SVG coordinates'
    assert page.locator('#plot path').count() > 1
    value = page.locator('#value').inner_text()
    assert value and 'NaN' not in value and 'undefined' not in value, value
    if expected_text is not None:
        assert expected_text.casefold() in value.casefold(), (expected_text, value)
    return value


def date(page, age):
    page.click('#now')
    page.fill('form input', str(age))
    page.click('form button')


def indicators_from_details(page, touch=False, keyboard=False):
    page.click('#more')
    button = page.locator('#panel button').first
    if keyboard:
        button.focus()
        button.press('Enter')
    elif touch:
        button.tap()
    else:
        button.click()


def errors_for(page):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('request', lambda r: errors.append(r.url) if not r.url.startswith(url) else None)
    return errors


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=browser_path)
    for touch, en in [(False, False), (True, True)]:
        ctx = b.new_context(
            viewport={'width': 390 if touch else 1440, 'height': 844 if touch else 900},
            has_touch=touch, is_mobile=touch,
        )
        page = ctx.new_page()
        page.set_default_timeout(6000)
        errors = errors_for(page)
        page.goto(url)
        page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=60000)
        if en:
            page.click('#lang')
        today = '2024 · 1.28 °C' if en else '2024 · 1,28 °C'
        no_data = 'No data for this date' if en else 'Sem dados para esta data'
        # Both entry points should select the same series and show the same values.
        for age, series, expected in [
            (0, 1, today), (0.000144, 1, '1880'),
            (0.000145, 4, '14 °C'), (150, 4, '°C'), (4540, 4, no_data),
        ]:
            date(page, age)
            page.click('#graph')
            global_value = graph(page, series, expected)
            page.click('#close')
            indicators_from_details(page, touch=touch)
            assert graph(page, series, expected) == global_value
            page.click('#close')
            print(f'PASS language={en}, touch={touch}, age={age}, default={series}', flush=True)
        # Explicitly verify unsupported series at 150 Ma and the observed
        # 2024 values for all three instrumental series at the present date.
        date(page, 150)
        indicators_from_details(page, touch=touch)
        for series in (1, 2, 3):
            selected(page, series)
            graph(page, series, no_data)
        for series in (4, 5):
            selected(page, series)
            row = next(r for r in paleo if r[0] < 150 <= r[1])
            graph(page, series, expected_measurement(page, series, row, en))
        page.click('#close')
        date(page, 0)
        indicators_from_details(page, touch=touch)
        for series in (1, 2, 3):
            selected(page, series)
            graph(page, series, expected_measurement(page, series, climate[-1], en))
        for series in (4, 5):
            selected(page, series)
            graph(page, series, no_data)
        page.click('#close')
        print(f'PASS language={en}, exact current and deep series, unsupported periods', flush=True)
        # Every series can be selected; slider navigation updates chronology and
        # the plotted value. Return to the details entry and use keyboard too.
        date(page, 0)
        indicators_from_details(page, keyboard=True)
        graph(page, 1, today)
        for series, suffix in [(1, '°C'), (2, 'ppm'), (3, 'mm'), (4, '°C'), (5, 'ppm')]:
            selected(page, series)
            slider = page.locator('#panel input')
            # Graph rendering replaces the select/slider asynchronously.
            expect(page.locator('#panel select')).to_have_value(str(series))
            slider.press('End')
            slider.press('Home')
            rows = [r for r in climate if r[series] is not None] if series < 4 else paleo
            first = graph(page, series, expected_measurement(page, series, rows[0], en))
            first_date = page.locator('#now').inner_text()
            slider.press('End')
            last = graph(page, series, expected_measurement(page, series, rows[-1], en))
            assert first != last
            assert first_date != page.locator('#now').inner_text()
            last_date = page.locator('#now').inner_text()
            plot = page.locator('#plot')
            (plot.tap if touch else plot.click)(position={'x': 10, 'y': 40})
            assert graph(page, series, suffix) != last
            assert page.locator('#now').inner_text() != last_date
            print(f'PASS language={en}, series={series}, slider and plot', flush=True)
        page.click('#close')
        date(page, 150)
        page.click('#compare')
        page.click('#graph')
        graph(page, 4, '°C')
        page.click('#close')
        expect(page.locator('#more')).to_be_hidden()
        page.click('#free')
        page.click('#tour')
        page.click('#play')  # pause on the first guided event
        page.click('#graph')
        graph(page, 4, no_data)
        page.click('#close')
        # Existing event-card path: show on timeline, then open indicators via details.
        page.click('#discover')
        page.get_by_role('button', name='All events' if en else 'Todos os acontecimentos').click()
        page.locator('#panel button').first.click()
        page.get_by_role('button', name='Show on timeline' if en else 'Ver na cronologia').click()
        indicators_from_details(page, touch=touch)
        graph(page, 4, no_data)
        page.click('#close')
        ctx.set_offline(True)
        page.reload()
        indicators_from_details(page, touch=touch)
        graph(page, 1, today)
        page.click('#close')
        assert not errors, errors
        print(f'PASS language={en}, comparison, tour, event card, offline, console/network', flush=True)
        ctx.close()
    b.close()
