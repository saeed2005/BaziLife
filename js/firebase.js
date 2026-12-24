/* Firebase initialization and shared cloud/session variables. */
const isOwner = () => !!cloudUser && OWNER_IDS.includes(cloudUser.uid);
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth(),
  db = firebase.firestore();
let cloudUser = null,
  cloudReady = false,
  applyingRemote = false,
  saveTimer = null,
  unsubscribeCloud = null,
  authMode = "login";
