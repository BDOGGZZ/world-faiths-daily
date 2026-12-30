# World faiths and their scriptures

An illustrated guide to eleven major world religions (Christianity, Islam, Hinduism, Buddhism, Sikhism, Judaism, Taoism, Confucianism, the Bahá'í Faith, Jainism and Shinto), with a daily reading app built in.

## Daily reading

Choose which of the eleven holy books to study. Each day you read one short part of each one you chose and answer a question about what you just read. Finish them all to keep your streak. Readings continue where you left off, so over time you read each text from beginning to end.

## Narration

Tap Listen on any reading to hear it read aloud, with the paragraph being read highlighted. The Voice button changes the voice and speed, and can make every reading start by itself. It uses the voices built into the phone or browser (the Web Speech API), so there are no audio files and nothing to pay for.

## Running it

Open `index.html` through any static web server (for example `python3 -m http.server`) and visit it in a browser. The readings load from the `r/` folder, so opening the file directly from disk will not work.

Outside claude.ai, progress is saved in the browser on that device.

## Accounts, leaderboard and profiles

Readers can sign in with Google to save progress to their account (so it follows them to any device), appear on the public leaderboard, and see their profile. This uses a free Firebase project. Until `firebase-config.js` holds a config, the account features stay hidden and progress is saved on the device only.

To turn accounts on:

1. Go to console.firebase.google.com and create a project (Google Analytics is not needed).
2. In Project settings, under Your apps, add a Web app. Copy the `firebaseConfig` object it shows and paste it into `firebase-config.js` in place of `null`. These values are not secret; they only identify the project.
3. In Build, Authentication, click Get started, then turn on the Google sign in provider.
4. In Authentication, Settings, Authorized domains, add `bdoggzz.github.io`.
5. In Build, Firestore Database, create a database (production mode, any location). On its Rules tab, paste the contents of `firestore.rules` and publish.

Leaderboard numbers are written by each reader's own browser, so they are for fun rather than proof.

## Texts and translations

| Faith | Text | Translation |
|---|---|---|
| Christianity | The Bible, Genesis to Revelation | King James Version, public domain |
| Islam | Quran | Marmaduke Pickthall (1930), public domain |
| Judaism | Torah | Jewish Publication Society (1917), public domain |
| Hinduism | Bhagavad Gita | Sir Edwin Arnold, The Song Celestial (1885), public domain |
| Buddhism | Dhammapada | Bhikkhu Sujato, CC0 |
| Taoism | Tao Te Ching | James Legge (1891), public domain |
| Bahá'í Faith | The Hidden Words | Shoghi Effendi, used under the Bahá'í International Community's non commercial terms |
| Sikhism | Japji Sahib | Retold in plain English for this site |
| Jainism | Agamas and Tattvartha Sutra | Retold in plain English for this site |
| Shinto | Kojiki | Retold in plain English for this site |

Follower counts are rounded estimates from Pew Research Center (2020) and the World Religion Database.
