browser.contextMenus.create({
  id: "discard-tab",
  title: "Discard Tab",
  contexts: ["tab"]
});

function discard_to_nearest(tabs_to_discard) {
  browser.tabs.query({ active: false, currentWindow: true, discarded: false }).then((non_discarded_tabs) => {
    const future_loaded_tabs = non_discarded_tabs.filter((non_discarded_tab) =>
      tabs_to_discard.every(
        (tab_to_discard) => tab_to_discard.id !== non_discarded_tab.id
      )
    );

    if (future_loaded_tabs.length == 0) {
      return;
    }

    const active_tab = tabs_to_discard.find((tab_to_discard) => tab_to_discard.active === true) ?? tabs_to_discard[0];

    var nearest_tab = future_loaded_tabs.reduce(function(prev, curr) {
      return (Math.abs(curr.index - active_tab.index) < Math.abs(prev.index - active_tab.index) ? curr : prev);
    });

    browser.tabs.update(nearest_tab.id, { active: true }).then((done) => {
      browser.tabs.discard(tabs_to_discard.map((tab_to_discard) => tab_to_discard.id));
    })
  });
}

browser.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "discard-tab") {
    browser.tabs.query({ highlighted: true, currentWindow: true }).then((highlighted_tabs) => {
      if (highlighted_tabs.some((selected_tab) => selected_tab.id === tab.id)) {
        discard_to_nearest(highlighted_tabs);
      } else {
        browser.tabs.discard(tab.id);
      }
    })
  }
});

browser.commands.onCommand.addListener(function(command) {
  if (command == "discard-tab-command") {
    browser.tabs.query({ highlighted: true, currentWindow: true }).then((highlighted_tabs) => {
      discard_to_nearest(highlighted_tabs);
    })
  }
});

