console.log("Background started");

chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension installed");
});
