// Run with Playwright installed and a local school containing a published, cleared report.
// Set REPORT_BASE_URL, REPORT_PASSWORD and REPORT_{TEACHER,LEADER,BURSAR,STUDENT}_EMAIL.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const origin = new URL(process.env.REPORT_BASE_URL);
assert.ok(['localhost', '127.0.0.1'].includes(origin.hostname));
assert.ok(process.env.REPORT_PASSWORD);

async function checkLayout(page, role, task) {
    if (task) await page.getByText(task, { exact: true }).first().click();
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 820 });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(contentWidth <= width, `${role} ${task} at ${width}px spans ${contentWidth}px`);
    }
}

async function checkAccount(browser, role) {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    page.setDefaultTimeout(60000);
    await page.goto(new URL('/login', origin).href, { waitUntil: 'domcontentloaded' });
    await page.locator('input[type=email]').fill(process.env['REPORT_' + role + '_EMAIL']);
    const password = page.locator('input[type=password]');
    await password.fill(process.env.REPORT_PASSWORD);
    await password.press('Enter');
    await page.waitForURL(/\/(dashboard|student|instructor)/);

    const path = role === 'STUDENT' ? '/student/reports' :
        role === 'BURSAR' ? '/dashboard/school-academics' : '/dashboard/school-academics/reports';
    await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded' });
    const expected = {
        TEACHER: 'Submit for review',
        LEADER: 'Review marks',
        BURSAR: 'Set class tuition',
        STUDENT: 'Download PDF',
    };
    await page.getByText(expected[role], { exact: true }).first().waitFor();
    await checkLayout(page, role, '');

    if (role === 'BURSAR') {
        assert.equal(await page.getByText(/Issue charge|Add a one-off charge/i).count(), 0);
        await checkLayout(page, role, 'Report access');
        const rule = page.locator('select[id^="fee-rule-"]').first();
        const inputs = rule.locator('xpath=ancestor::form').locator('input[type=number]:visible');
        for (const value of ['percent', 'balance', 'free', 'full']) {
            await rule.selectOption(value);
            assert.equal(await inputs.count(), ['percent', 'balance'].includes(value) ? 1 : 0);
        }
    }
    if (role === 'LEADER') {
        await checkLayout(page, role, 'Review marks');
        await checkLayout(page, role, 'Report cards');
    }
    if (role === 'STUDENT') {
        const link = page.locator('a[href*="/reports/"][href*="pdf=1"]').first();
        const response = await page.request.get(await link.evaluate(a => a.href));
        assert.equal(response.status(), 200);
        assert.equal((await response.body()).subarray(0, 5).toString(), '%PDF-');
    }
    console.log(role, 'passed');
    await page.context().close();
}

async function run() {
    const browser = await chromium.launch({ executablePath: process.env.REPORT_CHROMIUM || undefined });
    try {
        await Promise.all(['TEACHER', 'LEADER', 'BURSAR', 'STUDENT'].map(role => checkAccount(browser, role)));
    } finally {
        await browser.close();
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
