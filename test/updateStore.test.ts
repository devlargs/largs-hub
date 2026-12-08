import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyMainDownloadState, useUpdateStore } from "../src/store/update";

const api = {
  checkForUpdates: vi.fn(),
  downloadAndInstallUpdate: vi.fn(),
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("window", { electronAPI: api });
  useUpdateStore.setState({ status: "idle", newVersion: "", percent: 0, releaseUrl: "" });
});

describe("update store", () => {
  it("asks main to download only once, however many times Update now is pressed", () => {
    api.downloadAndInstallUpdate.mockReturnValue(new Promise(() => {}));
    useUpdateStore.setState({ status: "available", newVersion: "0.1.80" });

    useUpdateStore.getState().install();
    useUpdateStore.getState().install();

    expect(api.downloadAndInstallUpdate).toHaveBeenCalledTimes(1);
    expect(useUpdateStore.getState().status).toBe("downloading");
  });

  it("doesn't re-check while downloading, so the progress stays", () => {
    useUpdateStore.setState({ status: "downloading", percent: 40 });

    useUpdateStore.getState().check();

    expect(api.checkForUpdates).not.toHaveBeenCalled();
    expect(useUpdateStore.getState()).toMatchObject({ status: "downloading", percent: 40 });
  });

  it("offers the install after a check finds a verifiable update", async () => {
    api.checkForUpdates.mockResolvedValue({
      updateAvailable: true,
      version: "0.1.80",
      canInstall: true,
      releaseUrl: "https://github.com/devlargs/largs-hub/releases/tag/v0.1.80",
    });

    useUpdateStore.getState().check();
    await vi.waitFor(() => expect(useUpdateStore.getState().status).toBe("available"));
    expect(useUpdateStore.getState().newVersion).toBe("0.1.80");
  });

  it("shows a download error, not a check error, when the download fails", async () => {
    api.downloadAndInstallUpdate.mockRejectedValue(new Error("network"));
    useUpdateStore.setState({ status: "available" });

    useUpdateStore.getState().install();
    await vi.waitFor(() => expect(useUpdateStore.getState().status).toBe("install-error"));
  });

  it("reports a check that couldn't reach GitHub as an error, not up to date", async () => {
    api.checkForUpdates.mockResolvedValue({ updateAvailable: false, checkFailed: true });

    useUpdateStore.getState().check();
    await vi.waitFor(() => expect(useUpdateStore.getState().status).toBe("error"));
  });

  it("is up to date only when the check got an answer", async () => {
    api.checkForUpdates.mockResolvedValue({ updateAvailable: false });

    useUpdateStore.getState().check();
    await vi.waitFor(() => expect(useUpdateStore.getState().status).toBe("latest"));
  });

  it("treats a failed IPC call as a failed check", async () => {
    api.checkForUpdates.mockRejectedValue(new Error("ipc"));

    useUpdateStore.getState().check();
    await vi.waitFor(() => expect(useUpdateStore.getState().status).toBe("error"));
  });

  it("picks up a download main is already running, so Update now isn't offered again", () => {
    useUpdateStore.setState({ status: "available", newVersion: "0.1.82" });

    applyMainDownloadState({ downloading: true, version: "0.1.82", percent: 28 });

    expect(useUpdateStore.getState()).toMatchObject({
      status: "downloading",
      newVersion: "0.1.82",
      percent: 28,
    });
    useUpdateStore.getState().install();
    expect(api.downloadAndInstallUpdate).not.toHaveBeenCalled();
  });

  it("leaves the row alone when main isn't downloading", () => {
    useUpdateStore.setState({ status: "latest" });
    applyMainDownloadState({ downloading: false, version: null, percent: 0 });
    expect(useUpdateStore.getState().status).toBe("latest");
  });
});
