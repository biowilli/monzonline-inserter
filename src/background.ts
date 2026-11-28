import {NavigationHandler} from './navigation-handler.js'
import {websitesData} from './websites.js'

if (typeof chrome !== 'undefined') {
  const navigationHandler = new NavigationHandler(websitesData, chrome)
  chrome.action.onClicked.addListener(async (tab) => {
    if (tab.id !== undefined && tab.url) {
      await navigationHandler.handleNavigation({tabId: tab.id, url: tab.url})
    }
  })
}
