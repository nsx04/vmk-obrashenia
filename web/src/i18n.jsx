// Переводы сайта: қазақша (kk), русский (ru), English (en).
// Чтобы поправить текст, найдите ключ и измените строку нужного языка.
import { createContext, useContext, useEffect, useState } from 'react'

export const LANGS = [
  { code: 'kk', label: 'ҚАЗ', name: 'Қазақша' },
  { code: 'ru', label: 'РУС', name: 'Русский' },
  { code: 'en', label: 'ENG', name: 'English' },
]

const LOCALES = { ru: 'ru-RU', kk: 'kk-KZ', en: 'en-GB' }

const D = {
  ru: {
    'meta.title': 'Обращения — Высший медицинский колледж',
    'brand.name': 'Высший медицинский колледж',
    'brand.sub': 'акимата города Астаны',
    'lang.label': 'Язык сайта',

    'common.loading': 'Загрузка…',
    'common.back': '← Назад',
    'common.save': 'Сохранить',
    'common.saving': 'Сохранение…',
    'common.cancel': 'Отмена',
    'common.logout': 'Выйти',
    'common.serverError': 'Ошибка сервера',

    'home.title': 'Обращение к администрации',
    'home.lead': 'Выберите, к кому хотите обратиться',
    'home.loadError': 'Не удалось загрузить список. Обновите страницу.',
    'home.staffQ': 'Вы сотрудник колледжа?',
    'home.staffLogin': 'Вход для сотрудников',
    'privacy': 'Ваше обращение и номер телефона увидят только выбранный сотрудник и администратор системы. Больше никто доступа не имеет.',

    'send.notFound': 'Адресат не найден.',
    'send.toList': '← К списку',
    'send.to': 'Обращение к',
    'send.topic': 'Тема',
    'send.text': 'Текст обращения',
    'send.placeholder': 'Опишите ситуацию…',
    'send.consent': 'Я согласен(на) на обработку моего номера телефона для рассмотрения обращения. Номер хранится 1 год, затем удаляется.',
    'send.errShort': 'Опишите обращение подробнее (минимум 10 символов).',
    'send.errConsent': 'Нужно согласие на обработку номера телефона.',
    'send.errGeneric': 'Ошибка отправки. Попробуйте ещё раз.',
    'send.sending': 'Отправка…',
    'send.next': 'Далее — подтвердить номер',
    'send.verifyTitle': 'Последний шаг — подтвердите номер телефона в Telegram:',
    'send.step1': 'Нажмите кнопку ниже — откроется Telegram.',
    'send.step2': 'Нажмите «Запустить» (Start).',
    'send.step3': 'Нажмите «📱 Поделиться номером».',
    'send.confirmTg': 'Подтвердить в Telegram',
    'send.waiting': '⏳ Ожидаем подтверждение… Страница обновится сама. Ссылка действует 1 час.',
    'send.done': 'Обращение №{n} отправлено',
    'send.doneHint': 'Ответ придёт вам в Telegram от нашего бота.',
    'send.home': 'На главную',
    'send.urgent': 'Если вам нужна срочная помощь — подойдите в кабинет № ___ или позвоните по телефону ___. При угрозе жизни звоните 112.',

    'login.title': 'Вход для сотрудников',
    'login.password': 'Пароль',
    'login.error': 'Неверный email или пароль.',
    'login.submit': 'Войти',
    'login.busy': 'Вход…',

    'pw.title': 'Смена пароля',
    'pw.new': 'Новый пароль',
    'pw.repeat': 'Повторите пароль',
    'pw.short': 'Пароль должен быть не короче 8 символов.',
    'pw.mismatch': 'Пароли не совпадают.',
    'pw.fail': 'Не удалось сменить пароль. Попробуйте другой пароль.',
    'pw.save': 'Сохранить пароль',

    'nav.requests': '📩 Обращения',
    'nav.admin': 'Администратор',
    'nav.staff': 'Сотрудники',
    'nav.password': 'Пароль',
    'layout.noPosition': 'Ваш аккаунт не привязан к должности. Обратитесь к администратору системы.',

    'filter.active': 'Активные',
    'filter.all': 'Все',
    'status.new': 'Новое',
    'status.in_progress': 'В работе',
    'status.answered': 'Отвечено',
    'status.closed': 'Закрыто',
    'status.spam': 'Спам',
    'list.loadError': 'Не удалось загрузить обращения.',
    'list.empty': 'Обращений нет.',

    'msg.notFound': 'Обращение не найдено или нет доступа.',
    'msg.title': 'Обращение №{n}',
    'msg.date': 'Дата',
    'msg.topic': 'Тема',
    'msg.to': 'Кому',
    'msg.phone': 'Телефон',
    'msg.phoneDeleted': 'удалён (срок хранения истёк)',
    'msg.reply': 'Ответ',
    'msg.lastReply': 'Последний ответ: {d}',
    'msg.replyPh': 'Текст ответа — придёт студенту в Telegram',
    'msg.status': 'Статус',
    'msg.saveFail': 'Не удалось сохранить.',
    'msg.tgFail': 'Ответ сохранён, но не отправлен в Telegram. Попробуйте ещё раз.',
    'msg.tgOk': 'Ответ сохранён и отправлен студенту в Telegram.',
    'msg.saved': 'Сохранено.',
    'msg.delete': 'Удалить обращение',
    'msg.deleteConfirm': 'Удалить обращение №{n}? Это действие нельзя отменить.',
    'msg.deleteFail': 'Не удалось удалить обращение.',

    'staff.back': '← К обращениям',
    'staff.title': 'Сотрудники',
    'staff.lead': 'Если сотрудник ушёл, создайте аккаунт новому человеку и выберите его в нужной должности. Все обращения остаются за должностью.',
    'staff.tabPositions': 'Должности',
    'staff.tabAccounts': 'Аккаунты',
    'staff.loadPosErr': 'Не удалось загрузить должности.',
    'staff.loadAccErr': 'Не удалось загрузить аккаунты: ',
    'staff.noName': 'ФИО не указано',
    'staff.noAccount': 'Аккаунт не привязан — обращения некому читать',
    'staff.tagAdmin': 'Администратор',
    'staff.tagTg': 'Уведомления в Telegram',
    'staff.tagNoTg': 'Без уведомлений',
    'staff.tagHidden': 'Скрыта от студентов',
    'staff.tagOff': 'Отключена',
    'staff.edit': 'Изменить',
    'staff.fPosition': 'Должность',
    'staff.fName': 'ФИО сотрудника',
    'staff.fAccount': 'Аккаунт для входа',
    'staff.fNotLinked': 'Не привязан',
    'staff.fChat': 'Telegram chat id',
    'staff.fChatPh': 'Число от бота после /start',
    'staff.fVisible': 'Показывать студентам в списке адресатов',
    'staff.fActive': 'Должность активна (если выключить, сотрудник не сможет войти)',
    'staff.errPosName': 'Укажите название должности.',
    'staff.errChat': 'Chat id состоит только из цифр.',
    'staff.errDup': 'Этот аккаунт уже привязан к другой должности.',
    'staff.addPh': 'Новая должность, например «Куратор»',
    'staff.add': 'Добавить',
    'staff.errAdd': 'Не удалось добавить должность.',
    'staff.newAccount': 'Новый аккаунт',
    'staff.pwField': 'Пароль (от 8 символов)',
    'staff.creating': 'Создание…',
    'staff.create': 'Создать аккаунт',
    'staff.created': 'Аккаунт создан. Привяжите его к должности на вкладке «Должности».',
    'staff.notLinkedPos': 'Не привязан к должности',
    'staff.lastLogin': 'Последний вход {d}',
    'staff.neverLogged': 'Ещё не входил',
    'staff.changePw': 'Сменить пароль',
    'staff.pwChanged': 'Пароль изменён. Сообщите его сотруднику.',
  },

  kk: {
    'meta.title': 'Өтініштер — Жоғары медициналық колледж',
    'brand.name': 'Жоғары медициналық колледжі',
    'brand.sub': 'Астана қаласы әкімдігінің',
    'lang.label': 'Сайт тілі',

    'common.loading': 'Жүктелуде…',
    'common.back': '← Артқа',
    'common.save': 'Сақтау',
    'common.saving': 'Сақталуда…',
    'common.cancel': 'Болдырмау',
    'common.logout': 'Шығу',
    'common.serverError': 'Сервер қатесі',

    'home.title': 'Әкімшілікке өтініш',
    'home.lead': 'Кімге жүгінгіңіз келетінін таңдаңыз',
    'home.loadError': 'Тізімді жүктеу мүмкін болмады. Бетті жаңартыңыз.',
    'home.staffQ': 'Колледж қызметкерісіз бе?',
    'home.staffLogin': 'Қызметкерлерге кіру',
    'privacy': 'Өтінішіңізді және телефон нөміріңізді тек таңдалған қызметкер мен жүйе әкімшісі көреді. Басқа ешкімде қолжетімділік жоқ.',

    'send.notFound': 'Алушы табылмады.',
    'send.toList': '← Тізімге',
    'send.to': 'Өтініш алушы',
    'send.topic': 'Тақырып',
    'send.text': 'Өтініш мәтіні',
    'send.placeholder': 'Жағдайды сипаттаңыз…',
    'send.consent': 'Өтінішті қарау үшін телефон нөмірімді өңдеуге келісемін. Нөмір 1 жыл сақталады, содан кейін жойылады.',
    'send.errShort': 'Өтінішті толығырақ сипаттаңыз (кемінде 10 таңба).',
    'send.errConsent': 'Телефон нөмірін өңдеуге келісім қажет.',
    'send.errGeneric': 'Жіберу кезінде қате шықты. Қайталап көріңіз.',
    'send.sending': 'Жіберілуде…',
    'send.next': 'Әрі қарай — нөмірді растау',
    'send.verifyTitle': 'Соңғы қадам — телефон нөміріңізді Telegram-да растаңыз:',
    'send.step1': 'Төмендегі батырманы басыңыз — Telegram ашылады.',
    'send.step2': '«Бастау» (Start) батырмасын басыңыз.',
    'send.step3': '«📱 Поделиться номером» (нөмірмен бөлісу) батырмасын басыңыз.',
    'send.confirmTg': 'Telegram-да растау',
    'send.waiting': '⏳ Растауды күтудеміз… Бет өздігінен жаңарады. Сілтеме 1 сағат жарамды.',
    'send.done': '№{n} өтініш жіберілді',
    'send.doneHint': 'Жауап біздің боттан Telegram-ға келеді.',
    'send.home': 'Басты бетке',
    'send.urgent': 'Шұғыл көмек қажет болса — № ___ кабинетке келіңіз немесе ___ телефонына хабарласыңыз. Өмірге қауіп төнсе, 112-ге қоңырау шалыңыз.',

    'login.title': 'Қызметкерлерге кіру',
    'login.password': 'Құпиясөз',
    'login.error': 'Email немесе құпиясөз қате.',
    'login.submit': 'Кіру',
    'login.busy': 'Кіру…',

    'pw.title': 'Құпиясөзді өзгерту',
    'pw.new': 'Жаңа құпиясөз',
    'pw.repeat': 'Құпиясөзді қайталаңыз',
    'pw.short': 'Құпиясөз кемінде 8 таңбадан тұруы керек.',
    'pw.mismatch': 'Құпиясөздер сәйкес келмейді.',
    'pw.fail': 'Құпиясөзді өзгерту мүмкін болмады. Басқа құпиясөз енгізіп көріңіз.',
    'pw.save': 'Құпиясөзді сақтау',

    'nav.requests': '📩 Өтініштер',
    'nav.admin': 'Әкімші',
    'nav.staff': 'Қызметкерлер',
    'nav.password': 'Құпиясөз',
    'layout.noPosition': 'Аккаунтыңыз лауазымға байланыстырылмаған. Жүйе әкімшісіне хабарласыңыз.',

    'filter.active': 'Белсенді',
    'filter.all': 'Барлығы',
    'status.new': 'Жаңа',
    'status.in_progress': 'Жұмыста',
    'status.answered': 'Жауап берілді',
    'status.closed': 'Жабылды',
    'status.spam': 'Спам',
    'list.loadError': 'Өтініштерді жүктеу мүмкін болмады.',
    'list.empty': 'Өтініштер жоқ.',

    'msg.notFound': 'Өтініш табылмады немесе қолжетімділік жоқ.',
    'msg.title': '№{n} өтініш',
    'msg.date': 'Күні',
    'msg.topic': 'Тақырып',
    'msg.to': 'Кімге',
    'msg.phone': 'Телефон',
    'msg.phoneDeleted': 'жойылған (сақтау мерзімі өтті)',
    'msg.reply': 'Жауап',
    'msg.lastReply': 'Соңғы жауап: {d}',
    'msg.replyPh': 'Жауап мәтіні — студентке Telegram арқылы жіберіледі',
    'msg.status': 'Мәртебе',
    'msg.saveFail': 'Сақтау мүмкін болмады.',
    'msg.tgFail': 'Жауап сақталды, бірақ Telegram-ға жіберілмеді. Қайталап көріңіз.',
    'msg.tgOk': 'Жауап сақталып, студентке Telegram арқылы жіберілді.',
    'msg.saved': 'Сақталды.',
    'msg.delete': 'Өтінішті жою',
    'msg.deleteConfirm': '№{n} өтінішті жою керек пе? Бұл әрекетті қайтару мүмкін емес.',
    'msg.deleteFail': 'Өтінішті жою мүмкін болмады.',

    'staff.back': '← Өтініштерге',
    'staff.title': 'Қызметкерлер',
    'staff.lead': 'Қызметкер жұмыстан кетсе, жаңа адамға аккаунт ашып, оны тиісті лауазымда таңдаңыз. Барлық өтініштер лауазымда сақталады.',
    'staff.tabPositions': 'Лауазымдар',
    'staff.tabAccounts': 'Аккаунттар',
    'staff.loadPosErr': 'Лауазымдарды жүктеу мүмкін болмады.',
    'staff.loadAccErr': 'Аккаунттарды жүктеу мүмкін болмады: ',
    'staff.noName': 'Аты-жөні көрсетілмеген',
    'staff.noAccount': 'Аккаунт байланыстырылмаған — өтініштерді оқитын адам жоқ',
    'staff.tagAdmin': 'Әкімші',
    'staff.tagTg': 'Telegram хабарламалары',
    'staff.tagNoTg': 'Хабарламасыз',
    'staff.tagHidden': 'Студенттерден жасырылған',
    'staff.tagOff': 'Өшірілген',
    'staff.edit': 'Өзгерту',
    'staff.fPosition': 'Лауазым',
    'staff.fName': 'Қызметкердің аты-жөні',
    'staff.fAccount': 'Кіруге арналған аккаунт',
    'staff.fNotLinked': 'Байланыстырылмаған',
    'staff.fChat': 'Telegram chat id',
    'staff.fChatPh': '/start жазғаннан кейін бот жіберетін сан',
    'staff.fVisible': 'Студенттерге алушылар тізімінде көрсету',
    'staff.fActive': 'Лауазым белсенді (өшірілсе, қызметкер кіре алмайды)',
    'staff.errPosName': 'Лауазым атауын көрсетіңіз.',
    'staff.errChat': 'Chat id тек сандардан тұрады.',
    'staff.errDup': 'Бұл аккаунт басқа лауазымға байланыстырылған.',
    'staff.addPh': 'Жаңа лауазым, мысалы «Куратор»',
    'staff.add': 'Қосу',
    'staff.errAdd': 'Лауазымды қосу мүмкін болмады.',
    'staff.newAccount': 'Жаңа аккаунт',
    'staff.pwField': 'Құпиясөз (кемінде 8 таңба)',
    'staff.creating': 'Құрылуда…',
    'staff.create': 'Аккаунт құру',
    'staff.created': 'Аккаунт құрылды. Оны «Лауазымдар» қойындысында лауазымға байланыстырыңыз.',
    'staff.notLinkedPos': 'Лауазымға байланыстырылмаған',
    'staff.lastLogin': 'Соңғы кіру {d}',
    'staff.neverLogged': 'Әлі кірмеген',
    'staff.changePw': 'Құпиясөзді өзгерту',
    'staff.pwChanged': 'Құпиясөз өзгертілді. Оны қызметкерге хабарлаңыз.',
  },

  en: {
    'meta.title': 'Requests — Higher Medical College',
    'brand.name': 'Higher Medical College',
    'brand.sub': 'of the Astana City Akimat',
    'lang.label': 'Site language',

    'common.loading': 'Loading…',
    'common.back': '← Back',
    'common.save': 'Save',
    'common.saving': 'Saving…',
    'common.cancel': 'Cancel',
    'common.logout': 'Log out',
    'common.serverError': 'Server error',

    'home.title': 'Contact the administration',
    'home.lead': 'Choose who you want to contact',
    'home.loadError': 'Could not load the list. Please refresh the page.',
    'home.staffQ': 'Are you a college employee?',
    'home.staffLogin': 'Staff sign-in',
    'privacy': 'Only the staff member you choose and the system administrator will see your request and phone number. No one else has access.',

    'send.notFound': 'Recipient not found.',
    'send.toList': '← Back to list',
    'send.to': 'Request to',
    'send.topic': 'Topic',
    'send.text': 'Your message',
    'send.placeholder': 'Describe the situation…',
    'send.consent': 'I agree to the processing of my phone number for reviewing this request. The number is kept for 1 year and then deleted.',
    'send.errShort': 'Please describe your request in more detail (at least 10 characters).',
    'send.errConsent': 'Please agree to the processing of your phone number.',
    'send.errGeneric': 'Could not send. Please try again.',
    'send.sending': 'Sending…',
    'send.next': 'Next: confirm your number',
    'send.verifyTitle': 'Last step: confirm your phone number in Telegram:',
    'send.step1': 'Tap the button below to open Telegram.',
    'send.step2': 'Tap “Start”.',
    'send.step3': 'Tap “📱 Поделиться номером” (Share phone number).',
    'send.confirmTg': 'Confirm in Telegram',
    'send.waiting': '⏳ Waiting for confirmation… This page will update by itself. The link is valid for 1 hour.',
    'send.done': 'Request No. {n} has been sent',
    'send.doneHint': 'You will get the reply in Telegram from our bot.',
    'send.home': 'Back to home',
    'send.urgent': 'If you need urgent help, come to room No. ___ or call ___. In a life-threatening emergency, call 112.',

    'login.title': 'Staff sign-in',
    'login.password': 'Password',
    'login.error': 'Incorrect email or password.',
    'login.submit': 'Sign in',
    'login.busy': 'Signing in…',

    'pw.title': 'Change password',
    'pw.new': 'New password',
    'pw.repeat': 'Repeat password',
    'pw.short': 'The password must be at least 8 characters long.',
    'pw.mismatch': 'The passwords do not match.',
    'pw.fail': 'Could not change the password. Try a different one.',
    'pw.save': 'Save password',

    'nav.requests': '📩 Requests',
    'nav.admin': 'Administrator',
    'nav.staff': 'Staff',
    'nav.password': 'Password',
    'layout.noPosition': 'Your account is not linked to a position. Please contact the system administrator.',

    'filter.active': 'Active',
    'filter.all': 'All',
    'status.new': 'New',
    'status.in_progress': 'In progress',
    'status.answered': 'Answered',
    'status.closed': 'Closed',
    'status.spam': 'Spam',
    'list.loadError': 'Could not load requests.',
    'list.empty': 'No requests.',

    'msg.notFound': 'Request not found or you have no access.',
    'msg.title': 'Request No. {n}',
    'msg.date': 'Date',
    'msg.topic': 'Topic',
    'msg.to': 'To',
    'msg.phone': 'Phone',
    'msg.phoneDeleted': 'deleted (retention period expired)',
    'msg.reply': 'Reply',
    'msg.lastReply': 'Last reply: {d}',
    'msg.replyPh': 'Reply text — the student will get it in Telegram',
    'msg.status': 'Status',
    'msg.saveFail': 'Could not save.',
    'msg.tgFail': 'The reply was saved but not sent to Telegram. Please try again.',
    'msg.tgOk': 'The reply was saved and sent to the student in Telegram.',
    'msg.saved': 'Saved.',
    'msg.delete': 'Delete request',
    'msg.deleteConfirm': 'Delete request No. {n}? This cannot be undone.',
    'msg.deleteFail': 'Could not delete the request.',

    'staff.back': '← Back to requests',
    'staff.title': 'Staff',
    'staff.lead': 'If an employee leaves, create an account for the new person and select it for the position. All requests stay with the position.',
    'staff.tabPositions': 'Positions',
    'staff.tabAccounts': 'Accounts',
    'staff.loadPosErr': 'Could not load positions.',
    'staff.loadAccErr': 'Could not load accounts: ',
    'staff.noName': 'Name not set',
    'staff.noAccount': 'No account linked — nobody can read the requests',
    'staff.tagAdmin': 'Administrator',
    'staff.tagTg': 'Telegram notifications',
    'staff.tagNoTg': 'No notifications',
    'staff.tagHidden': 'Hidden from students',
    'staff.tagOff': 'Disabled',
    'staff.edit': 'Edit',
    'staff.fPosition': 'Position',
    'staff.fName': 'Employee name',
    'staff.fAccount': 'Sign-in account',
    'staff.fNotLinked': 'Not linked',
    'staff.fChat': 'Telegram chat id',
    'staff.fChatPh': 'Number the bot sends after /start',
    'staff.fVisible': 'Show to students in the recipient list',
    'staff.fActive': 'Position is active (if turned off, the employee cannot sign in)',
    'staff.errPosName': 'Enter the position name.',
    'staff.errChat': 'Chat id must contain digits only.',
    'staff.errDup': 'This account is already linked to another position.',
    'staff.addPh': 'New position, e.g. “Curator”',
    'staff.add': 'Add',
    'staff.errAdd': 'Could not add the position.',
    'staff.newAccount': 'New account',
    'staff.pwField': 'Password (at least 8 characters)',
    'staff.creating': 'Creating…',
    'staff.create': 'Create account',
    'staff.created': 'Account created. Link it to a position on the Positions tab.',
    'staff.notLinkedPos': 'Not linked to a position',
    'staff.lastLogin': 'Last sign-in {d}',
    'staff.neverLogged': 'Has not signed in yet',
    'staff.changePw': 'Change password',
    'staff.pwChanged': 'Password changed. Pass it on to the employee.',
  },
}

// Названия должностей хранятся в базе по-русски — здесь их переводы
const POSITIONS = {
  'Директор': { kk: 'Директор', en: 'Director' },
  'Заместитель директора по производственному обучению': {
    kk: 'Директордың өндірістік оқыту жөніндегі орынбасары',
    en: 'Deputy Director for Practical Training',
  },
  'Заместитель директора по учебно-воспитательной работе': {
    kk: 'Директордың оқу-тәрбие жұмысы жөніндегі орынбасары',
    en: 'Deputy Director for Academic and Student Affairs',
  },
  'Психолог': { kk: 'Психолог', en: 'Psychologist' },
  'Социальный педагог': { kk: 'Әлеуметтік педагог', en: 'Social Educator' },
  'Медицинская сестра': { kk: 'Медбике', en: 'Nurse' },
  'Администратор системы': { kk: 'Жүйе әкімшісі', en: 'System Administrator' },
}

// Темы обращений: в базу уходит русское значение, на экране — перевод
export const CATEGORIES = ['Вопрос', 'Жалоба', 'Предложение', 'Просьба о помощи', 'Другое']
const CATEGORY_NAMES = {
  'Вопрос': { kk: 'Сұрақ', en: 'Question' },
  'Жалоба': { kk: 'Шағым', en: 'Complaint' },
  'Предложение': { kk: 'Ұсыныс', en: 'Suggestion' },
  'Просьба о помощи': { kk: 'Көмек сұрау', en: 'Request for help' },
  'Другое': { kk: 'Басқа', en: 'Other' },
}

// Ответы сервера приходят по-русски — переводим известные
const SERVER_ERRORS = {
  'Неверный email': { kk: 'Email қате', en: 'Invalid email' },
  'Пароль должен быть не короче 8 символов': { kk: 'Құпиясөз кемінде 8 таңбадан тұруы керек', en: 'The password must be at least 8 characters long' },
  'Аккаунт с таким email уже есть': { kk: 'Мұндай email-мен аккаунт бар', en: 'An account with this email already exists' },
  'Доступно только администратору': { kk: 'Тек әкімшіге қолжетімді', en: 'Available to the administrator only' },
  'Нужно войти в систему': { kk: 'Жүйеге кіру қажет', en: 'Please sign in' },
  'Не выбран аккаунт': { kk: 'Аккаунт таңдалмаған', en: 'No account selected' },
  'Ошибка сервера': { kk: 'Сервер қатесі', en: 'Server error' },
}

function initialLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (saved && D[saved]) return saved
  } catch (e) { /* хранилище недоступно */ }
  const nav = (navigator.language || '').toLowerCase()
  if (nav.startsWith('kk')) return 'kk'
  if (nav.startsWith('en')) return 'en'
  return 'ru'
}

const LangContext = createContext({ lang: 'ru', setLang: () => {} })

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)

  const setLang = (code) => {
    setLangState(code)
    try { localStorage.setItem('lang', code) } catch (e) { /* не сохраняем */ }
  }

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = D[lang]['meta.title']
  }, [lang])

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>
}

export function useI18n() {
  const { lang, setLang } = useContext(LangContext)

  const t = (key, vars) => {
    let s = D[lang][key] ?? D.ru[key] ?? key
    if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]))
    return s
  }
  const pos = (name) => (lang === 'ru' ? name : POSITIONS[name]?.[lang] ?? name)
  const cat = (name) => (lang === 'ru' ? name : CATEGORY_NAMES[name]?.[lang] ?? name)
  const serverError = (text) => (lang === 'ru' ? text : SERVER_ERRORS[text]?.[lang] ?? text)
  const date = (iso) =>
    new Date(iso).toLocaleString(LOCALES[lang], {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })

  return { lang, setLang, t, pos, cat, serverError, date }
}
