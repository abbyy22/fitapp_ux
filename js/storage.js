const STORAGE_KEY = 'fit';

function loadState() {
   return Object.assign(
       {},
       window.FitAppData.DEFAULT_STATE,
       JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
   );
}

function saveState(state) {
   localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

window.FitAppStorage = {loadState, saveState};
