import assert from "node:assert/strict";
import test from "node:test";
import { withBuiltPage } from "./support/built-page-harness.js";

function createViewModel(component) {
  const viewModel = { ...component.private };
  for (const [name, value] of Object.entries(component)) {
    if (typeof value === "function") viewModel[name] = value;
  }
  return viewModel;
}

test("built Band page registers and renders its first frame", async () => {
  await withBuiltPage((pageExports) => {
    assert.equal(typeof pageExports.entry, "function");
    pageExports.entry(pageExports);
    assert.equal(typeof pageExports.default?.template, "function");
    assert.ok(Array.isArray(pageExports.default?.style));

    const firstFrame = pageExports.default.template({
      ...pageExports.default.private,
    });
    assert.equal(firstFrame.tag, "div");
  });
});

test("first frame does not wait for storage or phone callbacks", async () => {
  const storageRequests = [];
  const connection = {};

  await withBuiltPage(
    (pageExports) => {
      pageExports.entry(pageExports);
      const component = pageExports.default;
      const viewModel = createViewModel(component);

      component.onInit.call(viewModel);

      assert.equal(storageRequests.length, 1);
      assert.equal(viewModel.statusText, "读取中");
      assert.equal(viewModel.statusTimeText, "");
      assert.match(viewModel.clockTimeText, /^\d{2}:\d{2}$/);
      assert.equal(component.template(viewModel).tag, "div");
    },
    {
      interconnect: { instance: () => connection },
      storage: {
        get(options) {
          storageRequests.push(options);
        },
        set() {},
      },
    },
  );
});

test("built page applies Snapshot v1 to the visible weekly quota and reset inventory", async () => {
  const storageWrites = [];

  await withBuiltPage(
    (pageExports) => {
      pageExports.entry(pageExports);
      const component = pageExports.default;
      const viewModel = createViewModel(component);
      viewModel.requestNonce = "band-test-1";
      viewModel.refreshing = true;

      component.handleMessage.call(viewModel, {
        type: "quota_snapshot",
        nonce: "band-test-1",
        snapshot: {
          protocolVersion: 1,
          generatedAt: "2030-01-01T00:00:00.000Z",
          sourceStatus: "ok",
          limitsCollectedAt: "2030-01-01T00:00:00.000Z",
          windows: [
            {
              id: "codex:weekly",
              name: "weekly",
              windowMinutes: 10080,
              remainingPercent: 1,
              resetsAt: "2030-01-08T00:00:00.000Z",
              status: "current",
            },
          ],
          resetInventory: {
            status: "cached",
            availableCount: 2,
            cachedAt: "2030-01-01T00:00:00.000Z",
            items: [
              {
                id: "reset-1",
                title: "Full reset",
                status: "available",
                expiresAt: "2030-01-04T00:00:00.000Z",
              },
              {
                id: "reset-2",
                title: "Full reset",
                status: "available",
                expiresAt: "2030-01-05T00:00:00.000Z",
              },
            ],
          },
          link: { computer: "online", codex: "ok" },
        },
      });

      assert.equal(viewModel.statusText, "已同步");
      assert.equal(viewModel.statusTone, "healthy");
      assert.match(viewModel.statusTimeText, /^\d{2}:\d{2}$/);
      assert.equal(viewModel.resetCountText, "2");
      assert.equal(viewModel.resetExpiryText, "1月4日到期");
      assert.equal(viewModel.quotaRemainingText, "1%");
      assert.equal(viewModel.quotaResetText, "1月8日重置");
      assert.equal(viewModel.quotaTone, "danger");
      assert.equal(storageWrites.length, 1);
      assert.equal(component.template(viewModel).tag, "div");
    },
    {
      storage: {
        get() {},
        set(options) {
          storageWrites.push(options);
        },
      },
    },
  );
});

test("built page shows a fixed-height cached status when Windows is unreachable", async () => {
  await withBuiltPage((pageExports) => {
    pageExports.entry(pageExports);
    const component = pageExports.default;
    const viewModel = createViewModel(component);
    viewModel.requestNonce = "band-test-error";
    viewModel.lastSyncClockText = "06:02";
    viewModel.hasSnapshot = true;
    viewModel.quotaTone = "healthy";

    component.handleMessage.call(viewModel, {
      type: "quota_error",
      nonce: "band-test-error",
      code: "windows_unreachable",
    });

    assert.equal(viewModel.statusText, "离线");
    assert.equal(viewModel.statusTone, "danger");
    assert.equal(viewModel.statusTimeText, "06:02");
    assert.equal(viewModel.quotaTone, "healthy");
    assert.equal(component.template(viewModel).tag, "div");
  });
});

test("Band page diagnoses the AstroBox link before sending its first request", async () => {
  const diagnosisRequests = [];
  const sentMessages = [];
  const connection = {
    diagnosis(options) {
      diagnosisRequests.push(options);
      options.success({ status: 0 });
    },
    send(options) {
      sentMessages.push(options.data);
      options.success();
    },
  };

  await withBuiltPage(
    (pageExports) => {
      pageExports.entry(pageExports);
      const component = pageExports.default;
      const viewModel = createViewModel(component);

      component.onInit.call(viewModel);
      component.onShow.call(viewModel);

      assert.equal(diagnosisRequests.length, 1);
      assert.equal(diagnosisRequests[0].timeout, 8000);
      assert.equal(viewModel.connected, true);
      assert.equal(sentMessages.length, 1);
      assert.equal(sentMessages[0].type, "quota_request");
      assert.match(sentMessages[0].nonce, /^band-\d+$/);

      component.onHide.call(viewModel);
    },
    {
      interconnect: { instance: () => connection },
      storage: { get() {}, set() {} },
    },
  );
});

test("Band page retries diagnosis after a timeout and recovers without reopening the app", async () => {
  let diagnosisAttempt = 0;
  const sentMessages = [];
  const connection = {
    diagnosis(options) {
      diagnosisAttempt += 1;
      options.success({ status: diagnosisAttempt === 1 ? 204 : 0 });
    },
    send(options) {
      sentMessages.push(options.data);
      options.success();
    },
  };

  await withBuiltPage(
    (pageExports) => {
      pageExports.entry(pageExports);
      const component = pageExports.default;
      const viewModel = createViewModel(component);

      component.onInit.call(viewModel);
      component.onShow.call(viewModel);

      assert.equal(viewModel.connected, false);
      assert.equal(sentMessages.length, 1);

      component.finishRequest.call(viewModel);
      component.diagnoseConnection.call(viewModel);

      assert.equal(diagnosisAttempt, 2);
      assert.equal(viewModel.connected, true);
      assert.equal(sentMessages.length, 2);

      component.onHide.call(viewModel);
    },
    {
      interconnect: { instance: () => connection },
      storage: { get() {}, set() {} },
    },
  );
});

test("Band page sends immediately even when diagnosis never calls back", async () => {
  let diagnosisCount = 0;
  let sendCount = 0;
  const connection = {
    diagnosis() {
      diagnosisCount += 1;
    },
    send(options) {
      sendCount += 1;
      options.success();
    },
  };

  await withBuiltPage(
    (pageExports) => {
      pageExports.entry(pageExports);
      const component = pageExports.default;
      const viewModel = createViewModel(component);

      component.onInit.call(viewModel);
      component.onShow.call(viewModel);

      assert.equal(diagnosisCount, 1);
      assert.equal(sendCount, 1);
      assert.equal(viewModel.refreshing, true);
      assert.equal(viewModel.statusText, "同步中");

      component.onHide.call(viewModel);
    },
    {
      interconnect: { instance: () => connection },
      storage: { get() {}, set() {} },
    },
  );
});

test("Band page falls back to getReadyState on older interconnect runtimes", async () => {
  let readyStateChecks = 0;
  let sendCount = 0;
  const connection = {
    getReadyState(options) {
      readyStateChecks += 1;
      options.success({ status: 1 });
    },
    send(options) {
      sendCount += 1;
      options.success();
    },
  };

  await withBuiltPage(
    (pageExports) => {
      pageExports.entry(pageExports);
      const component = pageExports.default;
      const viewModel = createViewModel(component);

      component.onInit.call(viewModel);
      component.onShow.call(viewModel);

      assert.equal(readyStateChecks, 1);
      assert.equal(sendCount, 1);

      component.onHide.call(viewModel);
    },
    {
      interconnect: { instance: () => connection },
      storage: { get() {}, set() {} },
    },
  );
});
