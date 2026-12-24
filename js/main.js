/* Entry point. Loaded last. */
// App starts only after Firebase authentication and cloud state loading.
applyTheme();
auth.onAuthStateChanged((user) => {
  authBusy(false);
  if (user) startLife(user);
  else {
    cloudUser = null;
    cloudReady = false;
    if (unsubscribeCloud) unsubscribeCloud();
    document.getElementById("lifeApp").style.visibility = "hidden";
    document.getElementById("authGate").style.display = "grid";
  }
});
