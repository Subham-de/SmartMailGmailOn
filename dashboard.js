function showDashboard() {
  const loggedInUser = PropertiesService.getUserProperties().getProperty("LOGGED_IN_USER");
  if (!loggedInUser) {
    return showLoginPage({}, "Please login first to access the dashboard!");
  }

  const card = CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader()
        .setTitle("SmartMail Assistant Dashboard")
        .setSubtitle(`Logged in as: ${loggedInUser}`)
    );

  const section = CardService.newCardSection();

  // Contacts Button
  const contactAction = CardService.newAction().setFunctionName("showContactFormWithSessionCheck");
  const contactBtn = CardService.newTextButton()
    .setText("Contacts")
    .setOnClickAction(contactAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  // Jobs Button
  const jobAction = CardService.newAction().setFunctionName("showJobFormWithSessionCheck");
  const jobBtn = CardService.newTextButton()
    .setText("Jobs")
    .setOnClickAction(jobAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  //Job Parse
  const jobParseAction = CardService.newAction().setFunctionName("showJobParseForm");
  const jobParseBtn = CardService.newTextButton()
    .setText("Job Parse")
    .setOnClickAction(jobParseAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  //Email Sync
  const emailSyncAction = CardService.newAction().setFunctionName("showEmailSyncForm");
  const emailSyncBtn = CardService.newTextButton()
    .setText("Email Sync")
    .setOnClickAction(emailSyncAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  //Parse Candidate 
  const parseCandidateAction = CardService.newAction()
    .setFunctionName("showParseCandidate");
  const parseCandidateBtn = CardService.newTextButton()
    .setText("Parse Candidate")
    .setOnClickAction(parseCandidateAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);


  // Logout Button
  const logoutAction = CardService.newAction().setFunctionName("logout");
  const logoutBtn = CardService.newTextButton()
    .setText("Logout")
    .setOnClickAction(logoutAction)
    .setTextButtonStyle(CardService.TextButtonStyle.TEXT);

  section.addWidget(contactBtn)
    .addWidget(jobBtn)
    .addWidget(jobParseBtn)
    .addWidget(emailSyncBtn)
    .addWidget(parseCandidateBtn)
    .addWidget(logoutBtn);

  card.addSection(section);
  return card.build();
}

function logout(e) {
  PropertiesService.getUserProperties().deleteProperty("LOGGED_IN_USER");
  return showLoginPage({}, "You have successfully logged out!");
}

function showContactFormWithSessionCheck() {
  const loggedInUser = PropertiesService.getUserProperties().getProperty("LOGGED_IN_USER");
  if (!loggedInUser) {
    return showLoginPage({}, "Please login first to access contacts!");
  }
  return showContactListing();
}

function showJobFormWithSessionCheck() {
  const loggedInUser = PropertiesService.getUserProperties().getProperty("LOGGED_IN_USER");
  if (!loggedInUser) {
    return showLoginPage({}, "Please login first to access jobs!");
  }
  return showJobList();
}


function showJobParseWithSessionCheck() {
  const loggedInUser = PropertiesService.getUserProperties.getProperty("LOGGED_IN_USER");
  if (!loggedInUser) {
    return showLoginPage({}, "Please login first to access job parse!");
  }

  return showJobParseForm();
}
