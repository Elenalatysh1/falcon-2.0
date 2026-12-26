/* The Illustration set of Figma, in the same groups and the same order, with the line under each picture there.
   The files are in media/illustrations-library: name.png from an angle, name-front.png from the front.
   A picture: [name in Figma, light, line, place, English words, Arabic words]. The words are a real example: title, text, button. */
(function () {
  /* The screen it is on: the page of the web sidebar, and its name. "login" has no sidebar. */
  const PLACES = {
    transactions: ["transactions", "Transactions", "العمليات"],
    products: ["", "Products", "المنتجات"],
    notifications: ["", "Notifications", "الإشعارات"],
    customers: ["", "Customers", "العملاء"],
    sale: ["", "New sale", "عملية بيع"],
    payment: ["transactions", "Payment", "الدفع"],
    refund: ["transactions", "Refund", "الاسترداد"],
    transfers: ["transfers", "Transfers", "التحويلات"],
    invoicing: ["invoicing", "Invoicing", "الفواتير"],
    scan: ["", "Scan", "المسح"],
    team: ["team", "Team", "الفريق"],
    cards: ["cards", "Cards", "البطاقات"],
    security: ["settings", "Security", "الأمان"],
    login: ["login", "Log in", "تسجيل الدخول"],
    terminal: ["pos", "POS terminals", "نقاط البيع"],
    store: ["", "Online store", "المتجر الإلكتروني"],
    home: ["dashboard", "Dashboard", "لوحة التحكم"],
  };

  const GROUPS = [
    ["Empty states", "Nothing here yet, always red light.", [
      ["No transactions", "red", "No transactions yet, red light. A blank receipt from the terminal.", "transactions", ["No transactions yet", "Payments and transfers show up here as they happen.", "Send money"], ["لا توجد عمليات بعد", "ستظهر هنا المدفوعات والتحويلات.", "إرسال أموال"]],
      ["No products", "red", "No products yet, red light. A shop shelf with no items on it.", "products", ["No products yet", "Add your first product to start selling.", "Add product"], ["لا توجد منتجات بعد", "أضف أول منتج لتبدأ البيع.", "إضافة منتج"]],
      ["No products carton", "red", "No products yet, second version. An open carton with nothing inside.", "products", ["No products yet", "Import your list, or add them one by one.", "Import products"], ["لا توجد منتجات بعد", "استورد قائمتك، أو أضف المنتجات واحداً واحداً.", "استيراد المنتجات"]],
      ["No results", "red", "Nothing found, red light. A magnifier with the Hala mark in the glass.", "transactions", ["No results", "Try another word or clear the filters.", "Clear filters"], ["لا توجد نتائج", "جرّب كلمة أخرى أو امسح الفلاتر.", "مسح الفلاتر"]],
      ["No results device", "red", "Nothing found, second version. A magnifier resting on the terminal.", "transactions", ["No payment found", "Check the number on the receipt and search again.", "Search again"], ["لم نجد الدفعة", "تأكد من الرقم على الإيصال وابحث مرة أخرى.", "بحث جديد"]],
      ["No notifications", "red", "Nothing new, red light. A bell lying quiet on its side.", "notifications", ["No notifications", "We tell you here when something needs you."], ["لا توجد إشعارات", "نخبرك هنا عندما يحتاج شيء إلى انتباهك."]],
      ["No notifications desk bell", "red", "Nothing new, second version. A shop counter bell nobody rang.", "notifications", ["You are all caught up", "New orders and messages show up here."], ["لا جديد الآن", "ستظهر هنا الطلبات والرسائل الجديدة."]],
      ["No customers", "red", "No customers yet, red light. The empty place of a person.", "customers", ["No customers yet", "People you send an invoice to show up here.", "Add customer"], ["لا يوجد عملاء بعد", "سيظهر هنا كل من ترسل إليه فاتورة.", "إضافة عميل"]],
      ["No customers chair", "red", "No customers yet, second version. A chair, always with text next to it.", "customers", ["No customers yet", "Share your first payment link to see them here.", "Share a link"], ["لا يوجد عملاء بعد", "شارك أول رابط دفع ليظهر عملاؤك هنا.", "مشاركة رابط"]],
      ["Empty cart", "red", "Nothing in the cart, red light. An empty shopping basket.", "sale", ["The cart is empty", "Add a product to start the sale.", "Browse products"], ["السلة فارغة", "أضف منتجاً لتبدأ البيع.", "عرض المنتجات"]],
      ["Empty cart trolley", "red", "Nothing in the cart, second version. A shopping trolley.", "sale", ["Nothing in the cart yet", "Scan a product or pick it from the list.", "Scan a product"], ["لا شيء في السلة بعد", "امسح منتجاً أو اختره من القائمة.", "مسح منتج"]],
    ]],
    ["Payments", "Paying, sending and scanning. Green is done or ready to go, red is declined, amber is still waiting.", [
      ["Payment accepted", "green", "Payment went through, green light. A check on the terminal.", "payment", ["Payment accepted", "The receipt is ready to send.", "Send receipt"], ["تم قبول الدفع", "الإيصال جاهز للإرسال.", "إرسال الإيصال"]],
      ["Payment declined", "red", "Payment did not go through, red light. An X on the terminal.", "payment", ["Payment declined", "The bank did not accept the card. No money was taken.", "Try another card"], ["تم رفض الدفع", "لم يقبل البنك البطاقة. لم يُخصم أي مبلغ.", "جرّب بطاقة أخرى"]],
      ["Payment pending", "amber", "Payment still waiting, amber light. A clock on the screen.", "payment", ["Payment pending", "We are waiting for the bank. It can take a minute."], ["الدفع قيد الانتظار", "ننتظر رد البنك. قد يستغرق ذلك دقيقة."]],
      ["Pending", "amber", "Any other wait, amber light. An hourglass with the sand still running.", "home", ["We are reviewing your request", "You can close this page. We tell you when it is done.", "Done"], ["نراجع طلبك", "يمكنك إغلاق هذه الصفحة. نخبرك عند الانتهاء.", "تم"]],
      ["Ready to tap", "green", "Tap to pay is ready, green light. Tap waves on the terminal and a card.", "payment", ["Ready to tap", "Ask the customer to hold the card near the terminal."], ["جاهز للدفع باللمس", "اطلب من العميل تقريب البطاقة من الجهاز."]],
      ["Pay by phone", "green", "The customer pays with a phone. The phone is held to the terminal.", "payment", ["Pay with your phone", "Hold your phone near the terminal until you see the check."], ["ادفع بجوالك", "قرّب جوالك من الجهاز حتى تظهر علامة الصح."]],
      ["Refund", "green", "Money went back, green light. Coins go from the terminal to the card.", "refund", ["Refund sent", "The money is on its way back to the card of the customer.", "Done"], ["تم إرسال المبلغ المسترد", "المبلغ في طريقه إلى بطاقة العميل.", "تم"]],
      ["Bank payout", "green", "Money went to the bank, green light. A riyal coin goes into the bank.", "transfers", ["Your payout is in the bank", "The sales of yesterday are in your main account.", "View payout"], ["وصلت تسويتك إلى البنك", "مبيعات الأمس في حسابك الرئيسي.", "عرض التسوية"]],
      ["Transfer sent", "green", "Money sent, green light. A sealed envelope with the riyal.", "transfers", ["Transfer sent", "The money is on its way to the beneficiary.", "View transfer"], ["تم إرسال التحويل", "المبلغ في طريقه إلى المستفيد.", "عرض التحويل"]],
      ["Sent", "green", "A link, invoice or message sent, green light. A paper plane.", "invoicing", ["Invoice sent", "Your customer has the link to pay.", "New invoice"], ["تم إرسال الفاتورة", "وصل رابط الدفع إلى عميلك.", "فاتورة جديدة"]],
      ["Get paid with a link", "green", "Ask for money with a link, green light. A riyal drops into a message.", "invoicing", ["Get paid with a link", "Send it in a message, and the customer pays from the phone.", "Create link"], ["استقبل الدفع برابط", "أرسله في رسالة، ويدفع العميل من جواله.", "إنشاء رابط"]],
      ["Scan QR", "green", "Any QR to scan, green light. The code cut into a metal tile.", "scan", ["Scan the code", "Point your camera at the code to continue.", "Open camera"], ["امسح الرمز", "وجّه الكاميرا نحو الرمز للمتابعة.", "فتح الكاميرا"]],
      ["Scan QR device", "green", "Scan and pay, green light. The code on the Hala terminal.", "payment", ["Scan and pay", "The customer scans the code on the terminal."], ["امسح وادفع", "يمسح العميل الرمز الظاهر على الجهاز."]],
      ["Tips to your team", "green", "An extra for the team, green light. A riyal on top of the bill.", "team", ["Tips for your team", "Customers can add a little extra to the bill.", "Turn on tips"], ["إكراميات لفريقك", "يمكن للعميل إضافة مبلغ بسيط فوق الفاتورة.", "تفعيل الإكراميات"]],
    ]],
    ["Security", "Cards, login and permissions. Green lets the person in, red stops the person.", [
      ["Locked card", "red", "Card is locked, red light. A padlock in front of the Hala Cash card.", "cards", ["Card locked", "The wrong PIN was entered too many times.", "Unlock card"], ["البطاقة مقفلة", "أُدخل رقم سري خاطئ عدة مرات.", "فتح قفل البطاقة"]],
      ["Locked card block", "red", "Card is locked, second version. The Hala Cash card in a lock block.", "cards", ["This card is locked", "Ask your manager to unlock it.", "Ask to unlock"], ["هذه البطاقة مقفلة", "اطلب من مديرك فتح القفل.", "طلب فتح القفل"]],
      ["Card unlocked", "green", "Card works again, green light. An open padlock and the Hala Cash card.", "cards", ["Card unlocked", "You can pay with it again.", "Done"], ["تم فتح قفل البطاقة", "يمكنك الدفع بها من جديد.", "تم"]],
      ["Activate your card", "green", "First use of a new card, green light. A line of light wakes the card.", "cards", ["Your new card is here", "Activate it to start paying.", "Activate card"], ["وصلت بطاقتك الجديدة", "فعّلها لتبدأ الدفع بها.", "تفعيل البطاقة"]],
      ["No access", "red", "A page this person may not open, red belt. A queue barrier.", "team", ["You do not have access", "Ask the owner of the account to let you in.", "Ask for access"], ["ليس لديك صلاحية", "اطلب الوصول من مالك الحساب.", "طلب الوصول"]],
      ["Access granted", "green", "The person can open the page now, green belt. The barrier is open.", "team", ["You have access", "You can open this page now.", "Open page"], ["أصبحت لديك صلاحية", "يمكنك فتح هذه الصفحة الآن.", "فتح الصفحة"]],
      ["No access keyhole", "red", "A feature that needs a manager to unlock it, red light. A door lock.", "transfers", ["A manager has to unlock this", "Send a request, and your manager approves it.", "Send request"], ["يحتاج هذا إلى موافقة المدير", "أرسل طلباً ليوافق عليه مديرك.", "إرسال الطلب"]],
      ["Fingerprint", "green", "Protection by fingerprint on a full screen, green light. A safe.", "security", ["Your account is protected", "Only your fingerprint opens it on this phone.", "Done"], ["حسابك محمي", "لا يفتحه على هذا الجوال إلا بصمتك.", "تم"]],
      ["Fingerprint tile", "green", "Turn on fingerprint login in a sheet or a card, green light. A metal tile.", "security", ["Log in with your fingerprint", "Faster next time, on this phone only.", "Turn on"], ["سجّل الدخول ببصمتك", "أسرع في المرة القادمة، على هذا الجوال فقط.", "تفعيل"]],
      ["Fingerprint device", "green", "Log in with a fingerprint, green light. The print on the Hala terminal.", "login", ["Log in with your fingerprint", "Put your finger on the terminal to start your shift."], ["سجّل الدخول ببصمتك", "ضع إصبعك على الجهاز لتبدأ ورديتك."]],
      ["Session expired", "red", "Time ran out, on the web or for a link, red light. An alarm clock.", "login", ["Your session has ended", "Log in again to carry on.", "Log in"], ["انتهت الجلسة", "سجّل الدخول مرة أخرى للمتابعة.", "تسجيل الدخول"]],
      ["Session expired device", "red", "Log in again on the terminal, red light. A clock with an X on the screen.", "login", ["Time to log in again", "The terminal logged out to keep your sales safe.", "Log in"], ["سجّل الدخول من جديد", "خرج الجهاز تلقائياً لحماية مبيعاتك.", "تسجيل الدخول"]],
    ]],
    ["System", "Connection, devices and service. Green is ready to use, red is a problem, amber is a planned stop.", [
      ["No internet", "red", "No connection, red light. A struck-through Wi-Fi sign on the terminal.", "payment", ["No internet", "Check your connection and try again.", "Try again"], ["لا يوجد اتصال بالإنترنت", "تحقق من الاتصال وحاول مرة أخرى.", "أعد المحاولة"]],
      ["Back online", "green", "Connection is back, green light. A full Wi-Fi sign on the terminal.", "payment", ["You are back online", "You can take payments again.", "Continue"], ["عاد الاتصال", "يمكنك استقبال المدفوعات من جديد.", "متابعة"]],
      ["Connect your POS", "green", "Link the terminal to the account, green light. A cable that closes.", "terminal", ["Connect your terminal", "Link it to your account to see its sales here.", "Connect terminal"], ["اربط جهازك", "اربطه بحسابك لترى مبيعاته هنا.", "ربط الجهاز"]],
      ["This phone is ready", "green", "The phone can take payments now, green light. The Hala seal on a phone.", "payment", ["This phone is ready", "You can take card payments on it now.", "Take a payment"], ["جوالك جاهز", "يمكنك استقبال مدفوعات البطاقات عليه الآن.", "استقبال دفعة"]],
      ["NFC off", "red", "Tap to pay is off, red light. A metal tile with tap waves and an X.", "payment", ["NFC is off", "Turn it on in the phone settings to use tap to pay.", "Open settings"], ["خاصية NFC متوقفة", "فعّلها من إعدادات الجوال لاستخدام الدفع باللمس.", "فتح الإعدادات"]],
      ["NFC off device", "red", "Tap to pay is off on the terminal, red light. Tap waves and an X.", "terminal", ["Tap to pay is off", "Turn it on in the settings of the terminal.", "Open settings"], ["الدفع باللمس متوقف", "فعّله من إعدادات الجهاز.", "فتح الإعدادات"]],
      ["Server error", "red", "A problem on our side, on the web, red light. A server.", "home", ["Something went wrong", "The problem is on our side. Your money is safe.", "Try again"], ["حدث خطأ ما", "المشكلة من جانبنا. أموالك في أمان.", "أعد المحاولة"]],
      ["Server error device", "red", "Service down on the terminal, red light. A cloud with an X on the screen.", "terminal", ["The service is down", "We are working on it. Try again in a few minutes.", "Try again"], ["الخدمة متوقفة", "نعمل على إصلاحها. حاول بعد بضع دقائق.", "أعد المحاولة"]],
      ["Maintenance", "amber", "Planned work, back soon, amber light. A traffic cone.", "home", ["We are back soon", "This is planned work. Try again in a little while."], ["نعود قريباً", "هذه صيانة مجدولة. حاول بعد قليل."]],
      ["Maintenance device", "amber", "Planned work, on the terminal, amber light. A wrench on the screen.", "terminal", ["The terminal is updating", "It takes a few minutes. Keep it plugged in."], ["يجري تحديث الجهاز", "يستغرق بضع دقائق. أبقِه موصولاً بالكهرباء."]],
      ["Page not found", "red", "A link or page that does not exist, red light. A signpost with an X.", "home", ["Page not found", "The link is wrong, or the page has moved.", "Go to dashboard"], ["الصفحة غير موجودة", "الرابط غير صحيح، أو نُقلت الصفحة.", "إلى لوحة التحكم"]],
      ["Page not found device", "red", "A screen that does not exist on the terminal, red light. A page with an X.", "terminal", ["This screen is not here", "Go back and try from the main menu.", "Main menu"], ["هذه الشاشة غير موجودة", "ارجع وحاول من القائمة الرئيسية.", "القائمة الرئيسية"]],
    ]],
    ["Business", "The shop itself: open, selling and growing. Always green light.", [
      ["Store is live", "green", "The online store is open, green light. A phone that is a shop.", "store", ["Your store is live", "Share the link and take your first order.", "Share store"], ["متجرك مفتوح الآن", "شارك الرابط واستقبل أول طلب.", "مشاركة المتجر"]],
      ["Today at a glance", "green", "The day in numbers, green light. A calendar page with three bars.", "home", ["Your day at a glance", "Sales, refunds and payouts in one place.", "See today"], ["يومك في لمحة", "المبيعات والمبالغ المستردة والتسويات في مكان واحد.", "عرض اليوم"]],
      ["HALA Financing", "green", "Extra money from Hala, green light. A second bundle over yours.", "home", ["Extra money for your business", "See how much Hala can add to yours.", "See my offer"], ["تمويل إضافي لأعمالك", "اعرف المبلغ الذي يمكن أن تضيفه هلا.", "عرض التمويل"]],
    ]],
  ];

  const groups = GROUPS.map(([title, text, items]) => ({
    title, text,
    items: items.map(([name, light, line, place, en, ar]) => {
      const [page, enPlace, arPlace] = PLACES[place];
      return { id: name.toLowerCase().replace(/ /g, "-"), name, group: title, light, line, page, en, ar, place: { en: enPlace, ar: arPlace } };
    }),
  }));
  window.halaIllustrations = { groups, all: groups.flatMap(({ items }) => items) };
})();
