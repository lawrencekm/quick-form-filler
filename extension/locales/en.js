// English: the words used to recognise fields, and the sample data used to fill them.
//
// keywords: what labels, names, ids and placeholders say for each field type. Longer
//   phrases win over shorter ones. "=name" means the text must be exactly "name".
// makePersona: builds one consistent person, so that the name, email address, city
//   and postcode on a form belong together. r.pick(list) and r.int(min, max) are random.

QFF.locales.en = {
  // In English the last words usually say what a field is: "company email" is an email.
  headAtEnd: true,
  dateFormat: 'MM/DD/YYYY',

  // Ignored when matching "=" keywords.
  noise: ['your', 'please', 'enter', 'type', 'the', 'a', 'optional', 'required', 'here', 'input', 'field', 'txt'],

  // Options such as "Please select" that aren't real answers.
  placeholderOptions: ['select', 'choose', 'please', 'pick', 'none selected'],

  // Checkboxes to tick, and ones to leave alone unless they are required.
  agree: ['agree', 'accept', 'terms', 'conditions', 'consent', 'policy', 'i confirm', 'acknowledge'],
  marketing: ['newsletter', 'marketing', 'offers', 'promotions', 'promotional', 'updates', 'subscribe', 'news'],

  keywords: {
    prefix: ['salutation', 'honorific', 'name prefix', 'courtesy title'],
    firstName: ['first name', 'firstname', 'fname', 'given name', 'givenname', 'forename', '=first'],
    middleName: ['middle name', 'middlename', 'mname', 'middle initial', '=middle'],
    lastName: ['last name', 'lastname', 'lname', 'surname', 'family name', 'familyname', '=last'],
    fullName: ['full name', 'fullname', 'contact name', 'contact person', 'customer name', 'recipient name',
      'applicant name', 'guest name', 'client name', 'name of applicant', 'complete name', 'legal name',
      'real name', 'display name', 'first and last name', '=name', '=names', '=contact', '=recipient'],
    username: ['username', 'user name', 'user id', 'userid', 'login', 'login name', 'nickname', 'handle', 'screen name'],
    email: ['email', 'e mail', 'email address', 'e mail address', 'mail address', 'confirm email', 'email id'],
    password: ['password', 'passwd', 'passphrase', 'pwd', 'confirm password', 'repeat password'],
    pin: ['pin', 'pin code number', 'security pin'],
    otp: ['otp', 'one time code', 'one time password', 'verification code', 'confirmation code', 'two factor code', '2 fa code', 'sms code'],
    phone: ['phone', 'phone number', 'phone no', 'telephone', 'telephone number', 'tel', 'mobile', 'mobile number',
      'mobile phone', 'mobile no', 'cell', 'cell phone', 'cellphone', 'contact number', 'whatsapp', 'whatsapp number', 'whats app', 'whats app number', 'fax', 'fax number'],
    phoneCode: ['dialing code', 'dial code', 'country calling code', 'phone code', 'phone country code'],
    company: ['company', 'company name', 'organization', 'organisation', 'organization name', 'organisation name',
      'business', 'business name', 'employer', 'employer name', 'institution', 'firm'],
    jobTitle: ['job title', 'jobtitle', 'position', 'occupation', 'profession', 'job role', 'role', 'designation'],
    department: ['department', 'dept', 'division', 'team'],
    website: ['website', 'web site', 'website url', 'url', 'homepage', 'home page', 'web address', 'link', 'linkedin', 'linked in', 'portfolio'],
    addressFull: ['full address', 'mailing address', 'postal address', 'delivery address', 'shipping address', 'billing address',
      'home address', 'residential address', 'physical address', '=address', '=location'],
    address1: ['address line 1', 'address 1', 'address one', 'addr 1', 'addr', 'line 1', 'street', 'street address', 'street name', 'address'],
    address2: ['address line 2', 'address 2', 'address two', 'addr 2', 'line 2', 'apartment', 'apt', 'suite', 'unit', 'unit number', 'building', 'floor'],
    city: ['city', 'city name', 'town', 'city town', 'town city', 'suburb', 'locality', 'municipality'],
    state: ['state', 'state name', 'province', 'state province', 'county', 'region', 'state region'],
    postcode: ['zip', 'zip code', 'zipcode', 'postcode', 'post code', 'postal code', 'postalcode', 'postal'],
    country: ['country', 'country name', 'country region', 'country of residence', 'country of birth'],
    nationality: ['nationality', 'citizenship'],
    language: ['language', 'preferred language', 'native language', 'mother tongue'],
    gender: ['gender', 'sex'],
    birthDate: ['date of birth', 'birth date', 'birthdate', 'birthday', 'dob', 'bday', 'd o b'],
    age: ['age'],
    endDate: ['end date', 'check out', 'checkout date', 'check out date', 'return date', 'departure date', 'to date', 'due date',
      'deadline', 'date to', 'until', 'expiration date', 'valid until'],
    date: ['date', 'start date', 'check in', 'check in date', 'arrival date', 'from date', 'appointment', 'appointment date', 'date from', '=day'],
    time: ['time', 'start time', 'end time', 'appointment time', 'preferred time'],
    year: ['year', 'graduation year', 'year of graduation'],
    cardName: ['name on card', 'cardholder', 'cardholder name', 'card holder', 'card holder name', 'card name'],
    cardNumber: ['card number', 'cardnumber', 'credit card', 'credit card number', 'debit card', 'debit card number', 'card no', 'cc number', 'ccnumber', 'cc num'],
    cardExpiry: ['expiry', 'expiry date', 'card expiry', 'card expiry date', 'card expiration', 'card expiration date', 'exp date', 'expires', 'mm yy'],
    cardCvc: ['cvc', 'cvv', 'cvv 2', 'csc', 'card code', 'card security code', 'security code'],
    accountNumber: ['account number', 'account no', 'bank account', 'bank account number', 'acct number'],
    idNumber: ['id number', 'id no', 'national id', 'national id number', 'identity number', 'identification number', 'passport',
      'passport number', 'passport no', 'license number', 'licence number', 'student id', 'employee id', 'registration number', 'serial number'],
    taxId: ['tax id', 'tax number', 'tax pin', 'kra pin', 'vat', 'vat number', 'tin', 'ein'],
    quantity: ['quantity', 'qty', 'number of', 'how many', 'guests', 'adults', 'children', 'people', 'seats', 'tickets', 'nights', 'rooms', 'attendees'],
    price: ['price', 'amount', 'budget', 'cost', 'total', 'salary', 'income', 'donation', 'fee', 'expected salary'],
    percent: ['percent', 'percentage', 'discount', 'rate'],
    number: ['number', 'weight', 'height', 'width', 'length', 'duration', 'years of experience', 'experience years'],
    subject: ['subject', 'topic', 'headline', 'message subject', 'reason', '=title', 'post title'],
    message: ['message', 'comment', 'comments', 'notes', 'note', 'description', 'details', 'bio', 'about', 'about you', 'feedback',
      'question', 'questions', 'review', 'additional information', 'instructions', 'remarks', 'enquiry', 'inquiry', 'summary', 'cover letter'],
    product: ['product', 'product name', 'item', 'item name', 'project name', 'event name', 'service'],
    search: ['search', 'search query', 'keywords', '=q', '=query'],
    captcha: ['captcha', 'recaptcha', 'h captcha', 'hcaptcha', 'are you human', 'security check'],
  },

  makePersona(r) {
    const gender = r.pick(['female', 'male']);
    const place = r.pick([
      { city: 'Austin', state: 'Texas', stateCode: 'TX', postcode: '78701', area: '512' },
      { city: 'Seattle', state: 'Washington', stateCode: 'WA', postcode: '98101', area: '206' },
      { city: 'Denver', state: 'Colorado', stateCode: 'CO', postcode: '80202', area: '303' },
      { city: 'Chicago', state: 'Illinois', stateCode: 'IL', postcode: '60601', area: '312' },
      { city: 'Boston', state: 'Massachusetts', stateCode: 'MA', postcode: '02108', area: '617' },
      { city: 'Portland', state: 'Oregon', stateCode: 'OR', postcode: '97204', area: '503' },
      { city: 'Atlanta', state: 'Georgia', stateCode: 'GA', postcode: '30303', area: '404' },
      { city: 'Phoenix', state: 'Arizona', stateCode: 'AZ', postcode: '85004', area: '602' },
    ]);
    // 555-0100 to 555-0199 are set aside for made-up numbers, so nobody gets a call.
    const line = `01${r.int(10, 99)}`;
    return {
      gender,
      genderNames: gender === 'female' ? ['Female', 'Woman', 'F'] : ['Male', 'Man', 'M'],
      prefixNames: gender === 'female' ? ['Ms', 'Ms.', 'Mrs', 'Miss'] : ['Mr', 'Mr.'],
      firstName: r.pick(gender === 'female'
        ? ['Amelia', 'Grace', 'Naomi', 'Clara', 'Ruth', 'Sofia', 'Hannah', 'Leah', 'Joyce', 'Maya', 'Elena', 'Nora']
        : ['Daniel', 'Marcus', 'Samuel', 'Peter', 'Victor', 'Adam', 'Brian', 'Oscar', 'Felix', 'Martin', 'Simon', 'Isaac']),
      middleName: r.pick(gender === 'female' ? ['Rose', 'Anne', 'Jean'] : ['James', 'Lee', 'Paul']),
      lastName: r.pick(['Carter', 'Bennett', 'Morris', 'Hughes', 'Foster', 'Coleman', 'Barnes', 'Parker', 'Reed', 'Wallace', 'Griffin', 'Hayes', 'Walsh', 'Brooks']),
      company: r.pick(['Northwind Supplies', 'Bluebird Studio', 'Maple and Finch', 'Harbor Logistics', 'Cedar Analytics', 'Brightwater Foods']),
      jobTitle: r.pick(['Project Manager', 'Software Engineer', 'Accountant', 'Sales Manager', 'Product Designer', 'Operations Lead']),
      department: r.pick(['Operations', 'Finance', 'Marketing', 'Engineering', 'Sales']),
      address1: `${r.int(10, 990)} ${r.pick(['Oak', 'Maple', 'Cedar', 'Lake', 'Hill', 'Park', 'River'])} ${r.pick(['Street', 'Avenue', 'Road', 'Lane'])}`,
      address2: `${r.pick(['Apt', 'Suite', 'Unit'])} ${r.int(1, 40)}`,
      city: place.city,
      state: place.state,
      stateNames: [place.state, place.stateCode],
      postcode: place.postcode,
      country: 'United States',
      countryNames: ['United States', 'United States of America', 'USA', 'US'],
      phoneCode: '+1',
      phone: `${place.area}555${line}`,
      phoneFormats: [`+1${place.area}555${line}`, `${place.area}-555-${line}`, `(${place.area}) 555-${line}`, `+1 ${place.area} 555 ${line}`, `0${place.area}555${line}`],
      nationality: 'American',
      nationalityNames: ['American', 'United States'],
      language: 'English',
      subject: r.pick(['Question about my order', 'Request for more information', 'Booking enquiry', 'Feedback on your service']),
      product: r.pick(['Desk Lamp', 'Travel Mug', 'Canvas Bag', 'Wireless Mouse', 'Notebook Set']),
      phrase: r.pick(['Blue canvas bag', 'Early spring sample', 'Quiet morning walk', 'Second test entry', 'Green garden chair']),
      sentences: r.pick([
        ['This is sample text for testing the form.', 'Everything here was filled in automatically.', 'Please get in touch if you need more details.'],
        ['I would like to know more about your service.', 'Mornings are the best time to reach me.', 'Thank you for your help.'],
        ['The order arrived on time and in good condition.', 'I have one question about the next delivery.', 'A short reply by email is fine.'],
      ]),
    };
  },
};
