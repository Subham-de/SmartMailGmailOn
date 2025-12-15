function onHomepage(e) {
  if (isUserLoggedIn()) {
    return showDashboard();
  }
  return showLoginPage(e);
}


function showLoginPage(e = {}, errorMsg = "") {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Login").setSubtitle("Enter your credentials"));

  const section = CardService.newCardSection();

  const emailValue = e?.commonEventObject?.formInputs?.email?.stringInputs?.value[0] || "";
  console.log("Email Value:", emailValue);

  const emailField = CardService.newTextInput()
    .setFieldName("email")
    .setTitle("Email")
    .setValue(emailValue);

 const passwordField = CardService.newTextInput()
  .setFieldName("password")
  .setTitle("Password")
  .setHint("Enter your password");

  const loginBtn = CardService.newTextButton()
    .setText("Login")
    .setOnClickAction(CardService.newAction().setFunctionName("handleLogin"))
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  const registerBtn = CardService.newTextButton()
    .setText("Register")
    .setOnClickAction(CardService.newAction().setFunctionName("showRegisterPage"))
    .setTextButtonStyle(CardService.TextButtonStyle.TEXT);

  section.addWidget(emailField)
         .addWidget(passwordField)
         .addWidget(loginBtn)
         .addWidget(registerBtn);

  if (errorMsg) {
    section.addWidget(CardService.newTextParagraph()
      .setText(`<font color="red">${errorMsg}</font>`));
  }

  card.addSection(section);
  return card.build();
}

function handleLogin(e) {
  const formInputs = e.commonEventObject.formInputs;
  const email = formInputs.email?.stringInputs?.value[0] || "";
  const password = formInputs.password?.stringInputs?.value[0] || "";

  if (!email || !password) {
    return showLoginPage(e, "Both email and password are required!");
  }

  const apiUrl = "https://693a822c9b80ba7262ca3349.mockapi.io/users";
  const response = UrlFetchApp.fetch(apiUrl);
  const users = JSON.parse(response.getContentText());

  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    PropertiesService.getUserProperties().setProperty("LOGGED_IN_USER", email);
    return showDashboard();
  } else {
    return showLoginPage(e, "Invalid email or password!");
  }
}

function isUserLoggedIn() {
  const user = PropertiesService.getUserProperties().getProperty("LOGGED_IN_USER");
  return user && user !== "";
}
