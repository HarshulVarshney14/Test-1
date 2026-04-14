# Rectify chat AI Chrome Extension

# Reference:

[How to Build a Chrome Extension with React and TypeScript in 3 Minutes](https://youtu.be/qIuaHkXU0zM)
(https://github.com/pixochi/create-react-chrome-extension-ts/blob/main/src/index.tsx)

---

This project allows you to build a Chrome extension with React and TypeScript. It interacts with web applications such as Slack, Microsoft Teams, Gmail, and WhatsApp.

### Setup Instructions

Before running the extension, follow these steps:

1. **Install Dependencies:**
   After cloning the project or logging into the project, the first thing you need to do is install the required dependencies by running:

   ```bash
   npm install
   ```

2. **Build the Extension:**
   After installing dependencies, run the following command to build the extension:

   ```bash
   npm run build
   ```

   This will create a `build` folder, which contains a file named `RectifyChatAI.zip`.

3. **Download and Unzip the Built Extension:**
   Download the generated `RectifyChatAI.zip` file and unzip it into a directory on your local machine.

4. **Load the Extension in Chrome:**
   - Open Chrome and navigate to the Extensions page by typing `chrome://extensions` in the URL bar.
   - Enable **Developer Mode** by toggling the switch at the top-right.
   - Click on **Load unpacked**, and select the directory where the unzipped extension is located.

Your extension is now ready to use!

### Setup options

`rootElement` - your React root component that will be either rendered as a standard web app or injected to a web page by your Chrome extension

`injectExtensionTo` - a CSS selector for an element on a web page to which the extension will be injected to

`injectWebAppTo` - a CSS selector for an element to which the web app will be rendered if the app runs in development mode with `yarn start` or is built as a standard web app with `yarn build:web-app`

**Default options:**

```javascript
setupProject({
  rootElement: (
    <React.StrictMode>
      <App />
    </React.StrictMode>
  ),
  injectExtensionTo: "chatSuggestionExt",
  injectWebAppTo: "#AIRoot",
});
```

### Manifest files

The boilerplate contains 2 manifest files: an extension manifest for Google Chrome and a web app manifest if you want to make a PWA build.

`extension manifest` - [extension-manifest.json](https://github.com/pixochi/create-react-chrome-extension-ts/blob/main/public/extension-manifest.json)

`web app manifest` - [web-app-manifest.json](https://github.com/pixochi/create-react-chrome-extension-ts/blob/main/public/web-app-manifest.json)

The `build` folder will contain either of them depending on which build script you run - `npm run build` or `yarn build`

## Available Scripts

In the project directory, you can run:

### `npm run start`

Runs the app in the development mode.\
Open [http://localhost](http://localhost) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm run build`

**Builds the extension** for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and your extension is ready to be used in Developer mode or published to the Google Web Store!.

#### Open the extension in Developer mode

1. Open the Extension Management page by navigating to [chrome://extensions](chrome://extensions).
2. Enable Developer Mode by clicking the toggle switch next to **Developer mode**.
3. Click the **LOAD UNPACKED** button and select the extension directory.

### `npm run build:web-app`

**Builds the web app** for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

## add below this urls in the manifest.json in the match urls array

["https://app.slack.com/*", "https://teams.cloud.microsoft/*", "https://mail.google.com/*", "https://web.whatsapp.com/*"],
