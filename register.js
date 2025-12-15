function showRegisterPage(e = {}, errorMsg = "") {
  const card = CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader()
        .setTitle("Register")
        .setSubtitle("Create a new account")
    );

  const section = CardService.newCardSection();

  const nameField = CardService.newTextInput()
    .setFieldName("name")
    .setTitle("Full Name");

  const emailField = CardService.newTextInput()
    .setFieldName("email")
    .setTitle("Email");

  const passwordField = CardService.newTextInput()
    .setFieldName("password")
    .setTitle("Password")
    .setHint("Enter Your Password");

  const registerBtn = CardService.newTextButton()
    .setText("Register")
    .setOnClickAction(CardService.newAction().setFunctionName("handleRegister"))
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  section
    .addWidget(nameField)
    .addWidget(emailField)
    .addWidget(passwordField)
    .addWidget(registerBtn);

  if (errorMsg) {
    section.addWidget(
      CardService.newTextParagraph().setText(`<b>${errorMsg}</b>`)
    );
  }

  card.addSection(section);
  return card.build();
}

function handleRegister(e) {
  const formInputs = e.commonEventObject.formInputs;
  const name = formInputs.name?.stringInputs?.value[0] || "";
  const email = formInputs.email?.stringInputs?.value[0] || "";
  const password = formInputs.password?.stringInputs?.value[0] || "";

  if (!name || !email || !password) {
    return showRegisterPage(e, "All fields are required!");
  }

  const apiUrl = "https://693a822c9b80ba7262ca3349.mockapi.io/users";
  const response = UrlFetchApp.fetch(apiUrl);
  const users = JSON.parse(response.getContentText());

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return showRegisterPage(e, "Email already exists!");
  }

  const newUser = { name, email, password };

  UrlFetchApp.fetch(apiUrl, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(newUser)
  });

  return showLoginPage(e,"Registration successful! Please login.")
}
