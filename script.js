// ==========================================================================
// 1. CONSTANTS
// ==========================================================================

const STORAGE_KEY = "kidAround";
const CLOUD_KEY = `${STORAGE_KEY}CloudKey`; // the key of the copy on the server, not exported
// The copy on the server: POST {id, data} saves it for 7 days, GET ?id= gives {data} or 404
const CLOUD_API_URL = "https://functions.yandexcloud.net/<id>";
const OLD_STORAGE_KEY = "childActivityPlanner"; // data of play-to-grow, the previous version of the app
const DATA_VERSION = 5;
const CATALOGUE_URL = "data/activities.json";
const LANG = navigator.language.startsWith("ru") ? "ru" : "en";

// Shared vocabulary: the same ids are used in the catalogue, the child profile, feedback and scoring

const AREAS = ["gross_motor", "fine_motor", "sensory", "cognitive", "communication", "social_emotional", "creativity"];

const AREA_COLORS = {
    gross_motor: "var(--green)",
    fine_motor: "var(--yellow)",
    sensory: "var(--blue)",
    cognitive: "var(--violet)",
    communication: "var(--pink)",
    social_emotional: "var(--sky)",
    creativity: "var(--orange)",
};

const SKILLS = {
    gross_motor: ["head_control", "rolling", "sitting", "crawling", "standing", "walking", "running_jumping", "balance", "ball_skills"],
    fine_motor: ["grasping", "reaching", "hand_transfer", "releasing", "finger_skills", "tool_use", "building"],
    sensory: ["visual_tracking", "auditory_attention", "tactile_exploration", "distinguishing"],
    cognitive: ["attention_focus", "cause_effect", "object_permanence", "sorting", "counting", "memory", "experimenting", "problem_solving"],
    communication: ["responding_to_voice", "cooing_babbling", "gestures", "understanding_words", "first_words", "storytelling", "letters_sounds"],
    social_emotional: ["social_smile", "joint_attention", "turn_taking", "imitation", "pretend_play", "helping", "emotions", "rules"],
    creativity: ["drawing", "crafting", "rhythm"],
};

const SKILL_LEVELS = ["unknown", "emerging", "developing", "confident"];

const INTERESTS = [
    "music",
    "sounds",
    "faces",
    "moving_objects",
    "colors",
    "books",
    "textures",
    "water",
    "movement",
    "calm",
    "nature",
    "animals",
    "cars",
    "pretend",
    "building",
    "art",
    "cooking",
];

const MATERIALS = [
    "blanket",
    "rattle",
    "soft_toy",
    "toys",
    "ball",
    "mirror",
    "contrast_cards",
    "book",
    "fabric",
    "scarf",
    "container",
    "blocks",
    "cups",
    "spoons",
    "pot_and_spoon",
    "bowl",
    "bubbles",
    "button_toy",
    "pillows",
    "paper",
    "pencils",
    "paint",
    "brush",
    "glue",
    "dough",
    "stickers",
    "tape",
    "chalk",
    "cars",
    "balloon",
    "flashlight",
    "socks",
    "clothespins",
    "bottles",
    "rope",
    "food",
    "pasta",
    "seeds",
    "soap",
    "soda",
    "phone",
];

const DURATION_LIMITS = [0, 5, 10, 15, 30]; // minutes, 0 means no limit
const ENVIRONMENT_PREFS = ["either", "home", "outdoors"];
const INTENSITY_PREFS = ["either", "calm", "active"];
const EFFORT_PREFS = ["either", "low"];
const MESS_PREFS = ["either", "clean"];
// Quick buttons on the activity screen: conditions for right now, stronger than the ones in the profile
const QUICK_CONDITIONS = {
    short: {maxDuration: 5},
    tired: {effort: "low"},
    outdoors: {environment: "outdoors"},
};
const SEASON_MONTHS = {winter: [11, 0, 1, 2], summer: [4, 5, 6, 7, 8]};

// Manual interest marks cycle: none → like → dislike → none
const NEXT_MANUAL = {like: "dislike", dislike: null};
// Manual marks override scores inferred from feedback; all preference scores are in -100…100
const MANUAL_SCORE = {like: 100, dislike: -100};

// Recommendation score is a weighted sum of components, each in the 0–100 range
const RECOMMENDATION_WEIGHTS = {
    age: 0.2,
    skill: 0.2,
    interest: 0.2,
    feedback: 0.2,
    diversity: 0.1,
    practical: 0.1,
};

const PRETERM_DAYS = 21; // born this much before the due date (before 37 weeks) counts as preterm
const CORRECTED_UNTIL = 24; // months, up to this age activities for a preterm child follow the corrected age

const HISTORY_DAYS = 7; // days of history used for repetition and diversity
const SAME_ACTIVITY_PENALTY = 60; // points, fades over HISTORY_DAYS
const SIMILAR_ACTIVITY_PENALTY = 20; // points, scaled by similarity
const NOVELTY_BONUS = 10; // activity not recommended to the child before
const FAVORITE_BONUS = 10; // activity the parent marked with a heart
const EXPLORE_BONUS = 5; // activity with an interest the child has no observations for yet

// Skills that are just appearing are the most relevant. Unobserved skills stay neutral and never exclude an activity.
const SKILL_RELEVANCE = {unknown: 60, emerging: 100, developing: 85, confident: 40};
// Difficulty that suits an observed skill level
const SKILL_DIFFICULTY = {emerging: 0, developing: 1, confident: 2};
const DIFFICULTY_LEVEL = {easy: 0, medium: 1, challenging: 2};

const PERFORMED = ["completed", "partially_completed"];
const FINISHED = [...PERFORMED, "not_completed"];

const FEEDBACK_STATUSES = ["skipped", "not_completed", "partially_completed", "completed"];
const STATUS_COLORS = {
    skipped: "var(--help)",
    not_completed: "var(--yellow)",
    partially_completed: "var(--blue)",
    completed: "var(--green)",
};
const FEEDBACK_INTERESTS = ["hated", "disliked", "neutral", "liked", "loved"];
const FEEDBACK_DIFFICULTIES = ["not_observed", "too_easy", "appropriate", "too_hard"];
const REASONS = ["no_time", "no_materials", "child_not_in_mood", "not_suitable", "other"];
const NEEDS_REASON = ["not_completed", "skipped"];

const PREFERENCE_STEP = 25; // one "good" or "bad" response, "super" and "awful" count twice; repeated responses add up
const DIFFICULTY_STEP = 50; // one "too easy" or "too hard" response
const INTEREST_SCORE = {hated: -2, disliked: -1, neutral: 0, liked: 1, loved: 2}; // nothing for "not_observed"
const DIFFICULTY_SIGN = {too_easy: 1, too_hard: -1};
const HALF_LIFE_DAYS = 60; // older feedback weighs less
const INFERRED_HINT = 20; // inferred interest scores from this value are shown in the profile

const BACKUP_DAYS = 30; // how often to remind about saving a copy
const BACKUP_SNOOZE_DAYS = 7; // "Later" postpones the reminder

// Picture of an own activity, by its first area
const AREA_ART = {
    gross_motor: "ballGames",
    fine_motor: "tower",
    sensory: "treasureBasket",
    cognitive: "guess",
    communication: "conversation",
    social_emotional: "handSongs",
    creativity: "painting",
};

const DATA_LISTS = ["children", "recommendations", "feedback"];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// ==========================================================================
// 2. TRANSLATIONS
// ==========================================================================

// All user-visible strings live here: another language is one more object with the same keys
const pluralRu = (n, one, few, many) => ({one, few})[new Intl.PluralRules("ru").select(n)] ?? many;

const STRINGS = {
    ru: {
        locale: "ru-RU",
        appName: "Вокруг малыша",
        units: {days: "дн", weeks: "нед", months: "мес", years: "г", minutes: "мин"},
        firstDay: "первый день",

        /* --- Navigation --- */
        navigation: "Основная навигация",
        calendar: "Календарь",
        activity: "Занятие",
        statistics: "Статистика",
        child: "Ребенок",
        settings: "Настройки",
        nextChild: "Следующий ребенок",

        /* --- Common --- */
        save: "Сохранить",
        cancel: "Отмена",
        close: "Закрыть",
        delete: "Удалить",
        clear: "Очистить",
        storageError: "Не удалось сохранить данные: в браузере закончилось место.",

        /* --- Calendar --- */
        previousMonth: "Предыдущий месяц",
        nextMonth: "Следующий месяц",
        calendarEmpty: "не было занятий",
        weekdaysShort: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],

        /* --- Activity --- */
        welcomeTitle: "Идеи для игр с ребенком на каждый день",
        welcomeText:
            "Расскажите о ребенке, и приложение будет предлагать занятия " +
            "с учетом возраста, навыков, интересов и ваших возможностей.",
        localDataNote: "Данные хранятся только на этом устройстве и никуда не отправляются.",
        noActivityText:
            "По вашим условиям ничего не нашлось. Измените условия здесь или в профиле ребенка " +
            "или найдите занятие в каталоге.",
        noActivityForAge: (max) => `Сейчас в каталоге есть занятия для детей до возраста: ${max}.`,
        played: "Поиграли",
        more: "Подробнее",
        quickTitle: "Условия на сейчас",
        quick: {short: "5 минут", tired: "Мало сил", outdoors: "На улице"},
        quickEmpty: "С такими условиями сейчас ничего не нашлось.",
        share: "Поделиться",
        linkCopied: "Ссылка на занятие скопирована.",
        linkError: "Не удалось открыть занятие по ссылке.",
        playShared: "Выбрать это занятие",
        backupText: "Данные хранятся только в браузере и могут пропасть. Сохраните копию в файл.",
        backupSave: "Сохранить копию",
        backupLater: "Позже",
        another: "Другое занятие",
        noAlternative: "Других подходящих занятий пока нет.",
        activityName: "Название занятия",
        searchActivity: "Найти занятие",
        createActivity: "Новое занятие",
        descriptionLabel: "Описание",
        actualDuration: "Сколько длилось",
        durationMinutes: "Длительность, мин",
        ageFrom: "Возраст от",
        ageTo: "Возраст до",
        developmentAreas: "Развивающие области",
        createError: "Напишите название и выберите хотя бы одну развивающую область.",
        editActivity: "Изменить занятие",
        deleteActivity: "Удалить занятие",
        deleteActivityQuestion: "Удалить это занятие из каталога? Записи о нем в календаре сохранятся.",
        deleteEntry: "Удалить запись",
        deleteEntryQuestion: "Удалить эту запись из календаря?",
        whoPlayed: "Кто играл",
        startTimer: "Засечь время",
        favorite: "Избранное",
        favorites: "Избранное",
        ownActivities: "Свои",
        why: {
            favorite: "В избранном",
            likes: (list) => `Нравится — ${list.toLowerCase()}`,
            skill: (name) => `Навык — ${name.toLowerCase()}`,
            area: (name) => `Давно не было — ${name.toLowerCase()}`,
            season: "По сезону",
        },

        /* --- Feedback --- */
        feedbackTitle: "Понравилось ребенку?",
        feedbackStatus: "Результат",
        feedbackDifficulty: "Сложность",
        feedbackReason: "Что помешало",
        selectDate: "Выбрать дату",
        selectTime: "Выбрать время",
        selectHour: "Выбрать часы",
        selectMinute: "Выбрать минуты",
        previous: "Назад",
        next: "Вперед",
        stop: "Стоп",
        comment: "Комментарий",
        commentPlaceholder: "Необязательно",
        feedbackStatuses: {
            completed: "Получилось",
            partially_completed: "Частично",
            not_completed: "Не получилось",
            skipped: "Пропустили",
        },
        interestFeedback: {
            hated: "Ужасно",
            disliked: "Плохо",
            neutral: "Так себе",
            liked: "Хорошо",
            loved: "Супер",
            not_observed: "Не отмечено",
        },
        difficultyFeedback: {
            too_easy: "Слишком легко",
            appropriate: "В самый раз",
            too_hard: "Сложновато",
            not_observed: "Не заметно",
        },
        reasons: {
            no_time: "Не было времени",
            no_materials: "Нет материалов",
            child_not_in_mood: "Не было настроения",
            not_suitable: "Не подходит",
            other: "Другое",
        },

        mons: [
            "янв",
            "фев",
            "мар",
            "апр",
            "мая",
            "июн",
            "июл",
            "авг",
            "сен",
            "окт",
            "ноя",
            "дек",
        ],

        /* --- Statistics --- */
        statsEmpty: "Пока нет завершенных занятий. Запишите первое занятие на вкладке «Занятие».",
        statsPeriod: "Период",
        day: "День",
        week: "Неделя",
        month: "Месяц",
        previousPeriod: "Предыдущий период",
        nextPeriod: "Следующий период",
        timeTitle: "Время с ребенком",
        smoothed: "Сглажено",
        perDay: "мин / день",
        average: "Среднее",
        frequencyTitle: "Занятия",
        activeDays: (n) => `${n} ${pluralRu(n, "день", "дня", "дней")}`,
        areasTitle: "Развивающие области",
        feedbackTrendTitle: "Оценки занятий",
        positiveTitle: "Что нравится",
        positiveActivities: "Занятия",
        positiveSkills: "Навыки",
        hoursTitle: "Когда играете",
        entriesCount: (n) => `${n} ${pluralRu(n, "занятие", "занятия", "занятий")}`,
        noStatsInPeriod: "За это время занятий нет.",
        calendarDay: (count, minutes) => `${count} ${pluralRu(count, "занятие", "занятия", "занятий")}, ${minutes} мин`,
        /* --- Child profile --- */
        noChildText: "Пока нет ни одного профиля.",
        addChild: "Добавить ребенка",
        newChild: "Новый ребенок",
        profileTitle: "Профиль",
        name: "Имя",
        birthDate: "Дата рождения",
        dueDate: "ПДР (необязательно)",
        dueDateNote:
            "Ребенок родился раньше срока, поэтому до 2 лет занятия подбираются " +
            "по скорректированному возрасту — от предполагаемой даты родов.",
        corrected: (age) => `корр. ${age}`,
        gender: "Пол",
        genders: {girl: "Девочка", boy: "Мальчик"},
        weightLabel: "Вес",
        weightUnit: "г",
        deleteChild: "Удалить профиль",
        deleteChildQuestion: (name) =>
            `Удалить профиль «${name}» вместе с историей занятий? Это действие нельзя отменить.`,

        skillsTitle: "Навыки",
        skillsNote:
            "Отмечайте то, что замечаете сами. Это ваши наблюдения, а не медицинская " +
            "или стандартизированная оценка развития. Каждый ребенок развивается в своем темпе.",
        observed: (n) => (n ? `отмечено: ${n}` : ""),
        interestsTitle: "Интересы",
        interestsNote:
            "Одно нажатие — нравится, второе — не нравится, третье снимает отметку. " +
            "Стрелки ↑ и ↓ — то, что приложение заметило по отзывам. Ваша отметка всегда важнее.",
        interestStates: {
            like: "нравится",
            dislike: "не нравится",
            inferredLike: "по отзывам нравится",
            inferredDislike: "по отзывам не нравится",
        },
        conditionsTitle: "Условия для занятий",
        conditionsNote: "Необязательно. Помогает подбирать занятия, которые удобно провести.",
        durationLabel: "Сколько есть времени",
        environmentLabel: "Где заниматься",
        intensityLabel: "Какие занятия",
        effortLabel: "Сколько у вас сил",
        messLabel: "Можно ли пачкать",
        effortPrefs: {either: "Хватает", low: "Мало"},
        messPrefs: {either: "Можно", clean: "Лучше чисто"},
        materialsLabel: "Что есть под рукой",
        durationLimits: {0: "Неважно", 5: "До 5 мин", 10: "До 10 мин", 15: "До 15 мин", 30: "До 30 мин"},
        environmentPrefs: {either: "Неважно", home: "Дома", outdoors: "На улице"},
        intensityPrefs: {either: "Любые", calm: "Спокойные", active: "Подвижные"},

        /* --- Catalogue --- */
        searchPlaceholder: "Поиск по названию",
        allAreas: "Все области",
        anyDuration: "Любое время",
        filterArea: "Область развития",
        filterAge: "Возраст",
        filterDuration: "Длительность",
        filterInterest: "Интерес",
        nameNotFound: "Нет подходящего занятия с таким названием.",
        nothingFound: "Ничего не нашлось. Попробуйте изменить поиск или фильтры.",
        catalogueError:
            "Не удалось загрузить каталог занятий. Подключитесь к интернету и откройте приложение снова.",
        years: (n) => `${n.toLocaleString("ru-RU")} ${n % 1 ? "года" : pluralRu(n, "год", "года", "лет")}`,
        goal: "Цель",
        duration: "Время",
        place: "Где",
        character: "Характер",
        difficultyTitle: "Сложность",
        materialsTitle: "Материалы",
        video: "Посмотреть видео",
        noMaterials: "Ничего не нужно",
        instructions: "Как играть",
        variations: "Варианты",
        easier: "Проще",
        harder: "Сложнее",
        safety: "Безопасность",
        difficulty: {easy: "Легко", medium: "Средне", challenging: "Посложнее"},
        environment: {home: "Дома", outdoors: "На улице", either: "Дома или на улице"},
        intensity: {calm: "Спокойное", active: "Подвижное"},
        unknownActivity: "Занятие удалено",

        /* --- Settings --- */
        privacyNote:
            "Все данные хранятся только на этом устройстве и не синхронизируются. Перенести их можно файлом " +
            "или копией на сервере: она отправляется, только когда вы ее сохраняете, и зашифрована вашим ключом.",
        disclaimer:
            "Приложение помогает выбрать занятие для игры и общения. Оно не ставит диагнозы, " +
            "не оценивает развитие и не заменяет консультацию педиатра. Делайте столько занятий, " +
            "сколько удобно вашей семье.",
        support: "Сказать спасибо",
        mailTo: "Написать нам",
        privacy: "Политика конфиденциальности",
        exportData: "Сохранить на устройство",
        importData: "Восстановить из файла",
        cloudSave: "Сохранить на сервер",
        cloudKey: "Ключ копии",
        cloudCopy: "Скопировать ключ",
        cloudNote: "Копия хранится 7 дней. Ключ открывает ваши данные, не показывайте его другим.",
        cloudSaving: "Сохраняем копию…",
        cloudSaved: "Копия сохранена. Восстановить ее можно по ключу:",
        cloudFailed: "Сервер копий недоступен. Попробуйте позже.",
        cloudNotFound: "Копия не найдена, или срок ее хранения истек.",
        cloudWrongKey: "Неверный ключ.",
        restore: "Восстановить по ключу",
        restoreApply: "Восстановить",
        restoreQuestion: "Данные на этом устройстве будут заменены данными из копии. Продолжить?",
        resetPreferences: "Сбросить выводы из отзывов",
        deleteAll: "Удалить все данные",
        importError: "Не удалось прочитать файл. Выберите файл, сохраненный через «Сохранить на устройство».",
        importQuestion: "Данные на этом устройстве будут заменены данными из файла. Продолжить?",
        importConfirm: "Заменить",
        resetQuestion: (name) =>
            `Сбросить выводы из отзывов для профиля «${name}»? История занятий и ваши отметки интересов сохранятся.`,
        resetConfirm: "Сбросить",
        deleteAllQuestion:
            "Удалить все профили, историю, настройки и ключ копии с этого устройства? Это действие нельзя отменить. " +
            "Перед удалением можно сохранить данные в файл.",

        /* --- Vocabulary --- */
        areas: {
            gross_motor: "Крупная моторика",
            fine_motor: "Мелкая моторика",
            sensory: "Сенсорика",
            cognitive: "Познание",
            communication: "Речь",
            social_emotional: "Общение и эмоции",
            creativity: "Творчество",
        },
        skills: {
            head_control: "Держит голову",
            rolling: "Переворачивается",
            sitting: "Сидит",
            crawling: "Ползает",
            standing: "Стоит с опорой",
            grasping: "Захватывает игрушку",
            reaching: "Тянется к предметам",
            hand_transfer: "Перекладывает из руки в руку",
            releasing: "Кладет и отпускает предметы",
            finger_skills: "Нажимает и тычет пальчиком",
            visual_tracking: "Следит глазами за предметом",
            auditory_attention: "Прислушивается к звукам",
            tactile_exploration: "Исследует на ощупь",
            attention_focus: "Сосредотачивается на игрушке",
            cause_effect: "Повторяет действие ради результата",
            object_permanence: "Ищет спрятанную игрушку",
            responding_to_voice: "Откликается на голос",
            cooing_babbling: "Гулит и лепечет",
            gestures: "Использует жесты",
            understanding_words: "Понимает знакомые слова",
            social_smile: "Улыбается в ответ",
            joint_attention: "Смотрит туда же, куда взрослый",
            turn_taking: "Играет по очереди",
            imitation: "Подражает действиям и звукам",
            walking: "Ходит",
            running_jumping: "Бегает и прыгает",
            balance: "Держит равновесие",
            ball_skills: "Бросает и ловит мяч",
            tool_use: "Пользуется ложкой, кистью и другими инструментами",
            building: "Строит и собирает",
            distinguishing: "Различает цвета, формы и ощущения",
            sorting: "Сортирует и сравнивает",
            counting: "Считает и измеряет",
            memory: "Запоминает",
            experimenting: "Экспериментирует",
            problem_solving: "Решает задачи",
            first_words: "Говорит слова",
            storytelling: "Рассказывает истории",
            letters_sounds: "Слышит рифмы и звуки в словах",
            pretend_play: "Играет понарошку",
            helping: "Помогает и заботится",
            emotions: "Называет чувства",
            rules: "Играет по правилам",
            drawing: "Рисует",
            crafting: "Мастерит",
            rhythm: "Двигается и играет в ритм",
        },
        levels: {
            unknown: "Не замечали",
            emerging: "Появляется",
            developing: "Иногда",
            confident: "Уверенно",
        },
        interests: {
            music: "Музыка",
            sounds: "Звуки",
            faces: "Лица и общение",
            moving_objects: "Движущиеся предметы",
            colors: "Яркие предметы",
            books: "Книжки и картинки",
            textures: "Разные текстуры",
            water: "Вода",
            movement: "Движение",
            calm: "Спокойные занятия",
            nature: "Природа",
            animals: "Животные",
            cars: "Машинки",
            pretend: "Игры понарошку",
            building: "Строительство",
            art: "Творчество",
            cooking: "Готовка",
        },
        materials: {
            blanket: "Коврик или плед",
            rattle: "Погремушка",
            soft_toy: "Мягкая игрушка",
            ball: "Мягкий мяч",
            mirror: "Небьющееся детское зеркало",
            contrast_cards: "Контрастные картинки",
            book: "Книжки",
            fabric: "Лоскутки разных тканей",
            scarf: "Легкий платок",
            container: "Корзинка или коробка",
            blocks: "Крупные кубики",
            cups: "Пластиковые стаканчики",
            pot_and_spoon: "Кастрюля и деревянная ложка",
            bowl: "Миска или таз",
            bubbles: "Мыльные пузыри",
            button_toy: "Игрушка с кнопками",
            pillows: "Подушки",
            toys: "Игрушки",
            spoons: "Ложки",
            paper: "Бумага",
            pencils: "Карандаши",
            paint: "Краски",
            brush: "Кисть",
            glue: "Ножницы и клей",
            dough: "Пластилин",
            stickers: "Наклейки",
            tape: "Скотч",
            chalk: "Мелки",
            cars: "Машинки",
            balloon: "Воздушный шарик",
            flashlight: "Фонарик",
            socks: "Носки",
            clothespins: "Прищепки",
            bottles: "Пластиковые бутылки",
            rope: "Шнурок",
            food: "Продукты",
            pasta: "Макароны",
            seeds: "Семена",
            soap: "Средство для посуды",
            soda: "Сода и уксус",
            phone: "Телефон",
        },
    },

    en: {
        locale: "en-GB",
        appName: "Kid Around",
        units: {days: "d", weeks: "wk", months: "mo", years: "y", minutes: "min"},
        firstDay: "first day",

        /* --- Navigation --- */
        navigation: "Main navigation",
        calendar: "Calendar",
        activity: "Activity",
        statistics: "Statistics",
        child: "Child",
        settings: "Settings",
        nextChild: "Next child",

        /* --- Common --- */
        save: "Save",
        cancel: "Cancel",
        close: "Close",
        delete: "Delete",
        clear: "Clear",
        storageError: "Could not save: the browser has run out of space.",

        /* --- Calendar --- */
        previousMonth: "Previous month",
        nextMonth: "Next month",
        calendarEmpty: "no activities",
        weekdaysShort: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],

        /* --- Activity --- */
        welcomeTitle: "Ideas for playing with your child every day",
        welcomeText:
            "Tell us about your child, and the app will suggest activities to match their age, skills and interests " +
            "and what works for you.",
        localDataNote: "Your data is stored only on this device and is never sent anywhere.",
        noActivityText:
            "Nothing matches your conditions. Change them here or in your child's profile, or find an activity in the catalogue.",
        noActivityForAge: (max) => `The catalogue has activities for children up to ${max}.`,
        played: "We played",
        more: "More",
        quickTitle: "Conditions for now",
        quick: {short: "5 minutes", tired: "Low energy", outdoors: "Outdoors"},
        quickEmpty: "Nothing matches these conditions right now.",
        share: "Share",
        linkCopied: "Link to the activity copied.",
        linkError: "Could not open the activity from the link.",
        playShared: "Choose this activity",
        backupText: "Your data is kept only in the browser and can be lost. Save a copy to a file.",
        backupSave: "Save a copy",
        backupLater: "Later",
        another: "Another activity",
        noAlternative: "No other suitable activities for now.",
        activityName: "Activity name",
        searchActivity: "Find an activity",
        createActivity: "New activity",
        descriptionLabel: "Description",
        actualDuration: "How long it took",
        durationMinutes: "Duration, min",
        ageFrom: "Age from",
        ageTo: "Age to",
        developmentAreas: "Development areas",
        createError: "Enter a name and choose at least one development area.",
        editActivity: "Edit activity",
        deleteActivity: "Delete activity",
        deleteActivityQuestion: "Delete this activity from the catalogue? Its calendar records will stay.",
        deleteEntry: "Delete record",
        deleteEntryQuestion: "Delete this record from the calendar?",
        whoPlayed: "Who played",
        startTimer: "Start timer",
        favorite: "Favourite",
        favorites: "Favourites",
        ownActivities: "My own",
        why: {
            favorite: "A favourite",
            likes: (list) => `Likes – ${list.toLowerCase()}`,
            skill: (name) => `Skill – ${name.toLowerCase()}`,
            area: (name) => `Not lately – ${name.toLowerCase()}`,
            season: "In season",
        },

        /* --- Feedback --- */
        feedbackTitle: "Did your child like it?",
        feedbackStatus: "Result",
        feedbackDifficulty: "Difficulty",
        feedbackReason: "What got in the way",
        selectDate: "Choose date",
        selectTime: "Choose time",
        selectHour: "Choose hour",
        selectMinute: "Choose minute",
        previous: "Back",
        next: "Forward",
        stop: "Stop",
        comment: "Comment",
        commentPlaceholder: "Optional",
        feedbackStatuses: {
            completed: "Worked",
            partially_completed: "Partly",
            not_completed: "Didn't work",
            skipped: "Skipped",
        },
        interestFeedback: {
            hated: "Awful",
            disliked: "Bad",
            neutral: "So-so",
            liked: "Good",
            loved: "Super",
            not_observed: "Not rated",
        },
        difficultyFeedback: {
            too_easy: "Too easy",
            appropriate: "Just right",
            too_hard: "A bit hard",
            not_observed: "Not sure",
        },
        reasons: {
            no_time: "No time",
            no_materials: "No materials",
            child_not_in_mood: "Not in the mood",
            not_suitable: "Not suitable",
            other: "Other",
        },

        mons: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],

        /* --- Statistics --- */
        statsEmpty: "No finished activities yet. Record the first one on the Activity tab.",
        statsPeriod: "Period",
        day: "Day",
        week: "Week",
        month: "Month",
        previousPeriod: "Previous period",
        nextPeriod: "Next period",
        timeTitle: "Time together",
        smoothed: "Smoothed",
        perDay: "min / day",
        average: "Average",
        frequencyTitle: "Activities",
        activeDays: (n) => `${n} ${n === 1 ? "day" : "days"}`,
        areasTitle: "Development areas",
        feedbackTrendTitle: "Results",
        positiveTitle: "What they like",
        positiveActivities: "Activities",
        positiveSkills: "Skills",
        hoursTitle: "When you play",
        entriesCount: (n) => `${n} ${n === 1 ? "activity" : "activities"}`,
        noStatsInPeriod: "No activities in this period.",
        calendarDay: (count, minutes) => `${count} ${count === 1 ? "activity" : "activities"}, ${minutes} min`,
        /* --- Child profile --- */
        noChildText: "There are no profiles yet.",
        addChild: "Add a child",
        newChild: "New child",
        profileTitle: "Profile",
        name: "Name",
        birthDate: "Born (DD.MM.YYYY)",
        dueDate: "Due date (optional)",
        dueDateNote:
            "Your child was born early, so activities up to age 2 follow the corrected age, " +
            "counted from the due date.",
        corrected: (age) => `corrected ${age}`,
        gender: "Sex",
        genders: {girl: "Girl", boy: "Boy"},
        weightLabel: "Weight",
        weightUnit: "g",
        deleteChild: "Delete profile",
        deleteChildQuestion: (name) => `Delete the profile “${name}” with all its history? This cannot be undone.`,

        skillsTitle: "Skills",
        skillsNote:
            "Mark what you notice yourself. These are your observations, not a medical or standardised assessment. " +
            "Every child develops at their own pace.",
        observed: (n) => (n ? `marked: ${n}` : ""),
        interestsTitle: "Interests",
        interestsNote:
            "One tap means likes, a second one dislikes, a third one clears the mark. " +
            "Arrows ↑ and ↓ show what the app noticed in your feedback. Your own mark always comes first.",
        interestStates: {
            like: "likes",
            dislike: "dislikes",
            inferredLike: "seems to like",
            inferredDislike: "seems to dislike",
        },
        conditionsTitle: "Your conditions",
        conditionsNote: "Optional. Helps to suggest activities that are easy for you to do.",
        durationLabel: "How much time you have",
        environmentLabel: "Where",
        intensityLabel: "What kind",
        effortLabel: "Your energy",
        messLabel: "Mess",
        effortPrefs: {either: "Enough", low: "Low"},
        messPrefs: {either: "Fine", clean: "Better not"},
        materialsLabel: "What you have at hand",
        durationLimits: {0: "Any", 5: "Up to 5 min", 10: "Up to 10 min", 15: "Up to 15 min", 30: "Up to 30 min"},
        environmentPrefs: {either: "Anywhere", home: "At home", outdoors: "Outdoors"},
        intensityPrefs: {either: "Any", calm: "Calm", active: "Active"},

        /* --- Catalogue --- */
        searchPlaceholder: "Search by name",
        allAreas: "All areas",
        anyDuration: "Any time",
        filterArea: "Development area",
        filterAge: "Age",
        filterDuration: "Duration",
        filterInterest: "Interest",
        nameNotFound: "No suitable activity with this name.",
        nothingFound: "Nothing found. Try changing the search or the filters.",
        catalogueError: "Could not load the catalogue. Connect to the internet and open the app again.",
        years: (n) => `${n} ${n === 1 ? "year" : "years"}`,
        goal: "Goal",
        duration: "Time",
        place: "Where",
        character: "Kind",
        difficultyTitle: "Difficulty",
        materialsTitle: "Materials",
        video: "Watch the video",
        noMaterials: "Nothing needed",
        instructions: "How to play",
        variations: "Variations",
        easier: "Easier",
        harder: "Harder",
        safety: "Safety",
        difficulty: {easy: "Easy", medium: "Medium", challenging: "Challenging"},
        environment: {home: "At home", outdoors: "Outdoors", either: "At home or outdoors"},
        intensity: {calm: "Calm", active: "Active"},
        unknownActivity: "Deleted activity",

        /* --- Settings --- */
        privacyNote:
            "All data is stored only on this device and is not synced. You can move it with a file or a copy on the server: " +
            "the copy is sent only when you save it and is encrypted with your key.",
        disclaimer:
            "The app helps you choose activities for play and time together. It does not diagnose or assess development " +
            "and does not replace a paediatrician. Do as many activities as suits your family.",
        support: "Say thank you",
        mailTo: "Write to us",
        privacy: "Privacy policy",
        exportData: "Save to device",
        importData: "Restore from file",
        cloudSave: "Save to server",
        cloudKey: "Backup key",
        cloudCopy: "Copy the key",
        cloudNote: "The copy is kept for 7 days. The key opens your data, do not show it to anyone.",
        cloudSaving: "Saving the copy…",
        cloudSaved: "The copy is saved. Restore it with the key:",
        cloudFailed: "The backup server is unavailable. Try again later.",
        cloudNotFound: "The copy was not found or has expired.",
        cloudWrongKey: "Wrong key.",
        restore: "Restore with key",
        restoreApply: "Restore",
        restoreQuestion: "Data on this device will be replaced with data from the copy. Continue?",
        resetPreferences: "Reset what was learned",
        deleteAll: "Delete all data",
        importError: "Could not read the file. Choose a file saved with “Save to device”.",
        importQuestion: "Data on this device will be replaced with data from the file. Continue?",
        importConfirm: "Replace",
        resetQuestion: (name) =>
            `Reset what was learned from feedback for “${name}”? History and your interest marks will stay.`,
        resetConfirm: "Reset",
        deleteAllQuestion:
            "Delete all profiles, history, settings and the backup key from this device? This cannot be undone. " +
            "You can save your data to a file first.",

        /* --- Vocabulary --- */
        areas: {
            gross_motor: "Gross motor",
            fine_motor: "Fine motor",
            sensory: "Sensory",
            cognitive: "Thinking",
            communication: "Speech",
            social_emotional: "Social and emotional",
            creativity: "Creativity",
        },
        skills: {
            head_control: "Holds up the head",
            rolling: "Rolls over",
            sitting: "Sits",
            crawling: "Crawls",
            standing: "Stands with support",
            grasping: "Grasps a toy",
            reaching: "Reaches for things",
            hand_transfer: "Passes from hand to hand",
            releasing: "Puts down and lets go",
            finger_skills: "Presses and pokes with a finger",
            visual_tracking: "Follows with the eyes",
            auditory_attention: "Listens to sounds",
            tactile_exploration: "Explores by touch",
            attention_focus: "Focuses on a toy or task",
            cause_effect: "Repeats actions for a result",
            object_permanence: "Looks for a hidden toy",
            responding_to_voice: "Responds to voice",
            cooing_babbling: "Coos and babbles",
            gestures: "Uses gestures",
            understanding_words: "Understands familiar words",
            social_smile: "Smiles back",
            joint_attention: "Looks where you look",
            turn_taking: "Takes turns",
            imitation: "Copies actions and sounds",
            walking: "Walks",
            running_jumping: "Runs and jumps",
            balance: "Keeps balance",
            ball_skills: "Throws and catches a ball",
            tool_use: "Uses a spoon, brush and other tools",
            building: "Builds and assembles",
            distinguishing: "Tells colours, shapes and textures apart",
            sorting: "Sorts and compares",
            counting: "Counts and measures",
            memory: "Remembers",
            experimenting: "Experiments",
            problem_solving: "Solves problems",
            first_words: "Says words",
            storytelling: "Tells stories",
            letters_sounds: "Hears rhymes and sounds in words",
            pretend_play: "Plays pretend",
            helping: "Helps and cares",
            emotions: "Names feelings",
            rules: "Plays by the rules",
            drawing: "Draws",
            crafting: "Makes things",
            rhythm: "Moves and plays in rhythm",
        },
        levels: {
            unknown: "Not noticed",
            emerging: "Emerging",
            developing: "Sometimes",
            confident: "Confident",
        },
        interests: {
            music: "Music",
            sounds: "Sounds",
            faces: "Faces and chatting",
            moving_objects: "Moving things",
            colors: "Bright things",
            books: "Books and pictures",
            textures: "Textures",
            water: "Water",
            movement: "Movement",
            calm: "Calm activities",
            nature: "Nature",
            animals: "Animals",
            cars: "Cars",
            pretend: "Pretend play",
            building: "Building",
            art: "Art",
            cooking: "Cooking",
        },
        materials: {
            blanket: "Mat or blanket",
            rattle: "Rattle",
            soft_toy: "Soft toy",
            ball: "Soft ball",
            mirror: "Shatterproof baby mirror",
            contrast_cards: "High-contrast pictures",
            book: "Books",
            fabric: "Pieces of fabric",
            scarf: "Light scarf",
            container: "Basket or box",
            blocks: "Big blocks",
            cups: "Plastic cups",
            pot_and_spoon: "Saucepan and wooden spoon",
            bowl: "Bowl or basin",
            bubbles: "Soap bubbles",
            button_toy: "Toy with buttons",
            pillows: "Cushions",
            toys: "Toys",
            spoons: "Spoons",
            paper: "Paper",
            pencils: "Pencils",
            paint: "Paint",
            brush: "Brush",
            glue: "Scissors and glue",
            dough: "Modelling clay",
            stickers: "Stickers",
            tape: "Tape",
            chalk: "Chalk",
            cars: "Toy cars",
            balloon: "Balloon",
            flashlight: "Torch",
            socks: "Socks",
            clothespins: "Clothes pegs",
            bottles: "Plastic bottles",
            rope: "String",
            food: "Ingredients",
            pasta: "Dry pasta",
            seeds: "Seeds",
            soap: "Washing-up liquid",
            soda: "Baking soda and vinegar",
            phone: "Phone",
        },
    },
};

const S = STRINGS[LANG];

// ==========================================================================
// 3. STATE
// ==========================================================================

let data;
let catalogue = [];
let catalogueBase = [];
let catalogueError = false;
let todayRec = null;
let calendarMonth = new Date(); // any day of the shown month
let selectedDate = "";
let createForm = {areas: [], interestTags: [], environment: "either"};

let currentPage = "calendar";
let activityArea = "";
let ageFilter = null;
let durationFilter = 0;
let interestFilters = [];
let quick = []; // chosen QUICK_CONDITIONS, only until the app is closed
let sharedActivity = null; // activity opened from a link
let draft = {};
let draftRecId = null;
let editingRecId = null;
let activityDate = null;

let childFormNew = false;

let formGender = "boy";

let openedSheet = null;
let onModalYes = null;
let scrollLocked = false;
let lockedScrollY = 0;

// ==========================================================================
// 4. HELPERS
// ==========================================================================

const $ = (id) => document.getElementById(id);

const pad = (n) => String(n).padStart(2, "0");

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const now = () => new Date().toISOString();

const timeKey = (date = new Date()) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

const normalizeChildGender = (gender) => (gender === "female" || gender === "girl" ? "girl" : "boy");

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

const sum = (values) => values.reduce((total, x) => total + x, 0);

const average = (values) => sum(values) / values.length;

const toggle = (list, item) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

// Calendar days are local YYYY-MM-DD strings, never UTC conversions
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const parseDate = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
};

const formatDate = (key, options) => parseDate(key).toLocaleDateString(S.locale, options);

const shortDate = (key) => `${Number(key.slice(8))} ${S.mons[Number(key.slice(5, 7)) - 1]}`;

const shiftDate = (key, days) => {
    const date = parseDate(key);
    date.setDate(date.getDate() + days);
    return dateKey(date);
};

// 0 for Monday
const weekdayOf = (key) => (parseDate(key).getDay() + 6) % 7;

const monthStart = (date, shift = 0) => new Date(date.getFullYear(), date.getMonth() + shift, 1);

// Day numbers come from UTC so that daylight saving changes never shift them
const dayNumber = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    return Date.UTC(y, m - 1, d) / 86400000;
};

const daysBetween = (from, to) => dayNumber(to) - dayNumber(from);

const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();

const minutesText = (minutes) => `${Math.round(minutes)} ${S.units.minutes}`;

// Completed months plus the days since the last monthly birthday.
// A birthday on the 31st falls on the last day of shorter months.
const ageOf = (birthDate, today = dateKey()) => {
    const [by, bm, bd] = birthDate.split("-").map(Number);
    const [ty, tm, td] = today.split("-").map(Number);
    let months = (ty - by) * 12 + (tm - bm);
    if (td < Math.min(bd, daysInMonth(ty, tm - 1))) months--;
    const year = by + Math.floor((bm - 1 + months) / 12);
    const month = (bm - 1 + months) % 12;
    const anniversary = dateKey(new Date(year, month, Math.min(bd, daysInMonth(year, month))));
    return {months, days: daysBetween(anniversary, today)};
};

// Between years and months, months and weeks: wider than the space after a number
const AGE_GAP = "\u2003";

// Age in months: "7 мес", "2 г  3 мес"
const ageLabel = (months) => {
    const u = S.units;
    if (months < 24) return `${months} ${u.months}`;
    const rest = months % 12;
    return `${Math.floor(months / 12)} ${u.years}` + (rest ? `${AGE_GAP}${rest} ${u.months}` : "");
};

const isCorrected = ({birthDate, dueDate}, date = dateKey()) =>
    !!dueDate && daysBetween(birthDate, dueDate) >= PRETERM_DAYS && ageOf(birthDate, date).months < CORRECTED_UNTIL;

// Age in months for choosing activities: a preterm child's age is counted from the due date
const childMonths = (child, date = dateKey()) =>
    isCorrected(child, date) ? Math.max(0, ageOf(child.dueDate, date).months) : ageOf(child.birthDate, date).months;

const formatAge = (birthDate) => {
    const {months, days} = ageOf(birthDate);
    const weeks = Math.floor(days / 7);
    const u = S.units;
    if (months === 0) return weeks ? `${weeks} ${u.weeks}` : days ? `${days} ${u.days}` : S.firstDay;
    if (months < 3 && weeks) return `${months} ${u.months}${AGE_GAP}${weeks} ${u.weeks}`;
    return ageLabel(months);
};

// Builds an element. Strings become text nodes, so catalogue and user text is never parsed as HTML.
// False and null children are skipped to allow `condition && child`.
const el = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter((child) => child != null && child !== false));
    return node;
};

const wordsOf = (text) => text.toLowerCase().replaceAll("ё", "е").match(/[\p{L}\d]+/gu) ?? [];

// Every word of the query is the beginning of a word of the title: "лед" does not find "следы".
// The ending of a long word may differ: "молоко" finds "в молоке"
const matchesQuery = (title, query) => {
    const words = wordsOf(title);
    return wordsOf(query).every((q) => words.some((word) => word.startsWith(q.length > 4 ? q.slice(0, -1) : q)));
};

const debounce = (fn, ms) => {
    let timer = null;
    return () => {
        clearTimeout(timer);
        timer = setTimeout(fn, ms);
    };
};

const show = (node, visible = true) => node.classList.toggle("hidden", !visible);
const hide = (...nodes) => nodes.forEach((node) => show(node, false));

// Moves a range slider and fills its track up to the thumb
const setRange = (input, value) => {
    input.value = value;
    input.style.setProperty("--value", `${(input.value / input.max) * 100}%`);
};

const icon = (name, className = "tool") => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `sprite.svg#${name}`);
    svg.append(use);
    return svg;
};

const capitalize = (text) => text.charAt(0).toLocaleUpperCase(S.locale) + text.slice(1);

// "Декабрь 2026": with the year in the format Russian adds "г."
const monthTitle = (date) => `${capitalize(date.toLocaleDateString(S.locale, {month: "long"}))} ${date.getFullYear()}`;

// Joins labels into one phrase: "Выполнено, понравилось, в самый раз"
const phrase = (parts) =>
    parts
        .filter(Boolean)
        .map((part, i) => (i ? part.toLocaleLowerCase(S.locale) : part))
        .join(", ");

// ==========================================================================
// 5. DOM ELEMENTS
// ==========================================================================

/* --- Pages and navigation --- */
const pages = {
    calendar: $("calendar-page"),
    activity: $("activity-page"),
    search: $("search-page"),
    create: $("create-page"),
    stats: $("stats-page"),
    child: $("child-page"),
    settings: $("settings-page"),
};

const nav = $("nav");
const navBar = $("nav-bar");
const navButtons = [...nav.querySelectorAll("button")];

const header = $("top");
const topSelected = $("top-selected");
const topChildren = $("top-children");
const childSelect = $("child-select");
const plus = $("plus");
const childAge = $("child-age");
const childNames = $("child-names");

/* --- Calendar --- */
const calendarWelcome = $("calendar-welcome");
const calendarMain = $("calendar-main");
const calendarEl = $("calendar");
const calendars = $("calendars");
const chosenDay = $("chosen-day");
const dayEntries = $("day-entries");
const backup = $("backup");
const backupSave = $("backup-save");
const backupLater = $("backup-later");

/* --- Activity --- */
const activityWelcome = $("activity-welcome");
const activityMain = $("activity-main");
const activityName = $("activity-name");
const activityNameClear = $("activity-name-clear");
const activitySuggestions = $("activity-suggestions");
const activitySearch = $("activity-search");
const activityAdd = $("activity-add");
const activityRefresh = $("activity-refresh");
const activityNoResult = $("activity-no-result");
const activityInput = $("activity-input");
const quickConditions = $("quick-conditions");
const activityHead = $("activity-head");
const activityBody = $("activity-body");
const playActions = $("play-actions");
const played = $("played");
const sharedActions = $("shared-actions");
const sharedNote = $("shared-note");
const sharedPlay = $("shared-play");
const sharedAddChild = $("shared-add-child");
const feedbackForm = $("feedback-form");
const fbDate = $("fb-date");
const fbDateValue = $("fb-date-value");
const fbTime = $("fb-time");
const fbTimeValue = $("fb-time-value");
const activityConfirm = $("activity-confirm");
const activityCancel = $("activity-cancel");
const timePicker = $("time-picker");
const clock = $("clock");
const hand = $("hand");
const line = $("line");
const white = $("white");
const black = $("black");
const timeDayButton = $("time-day");
const timeHourButton = $("time-hour");
const timeMinuteButton = $("time-minute");
const timeCalendar = $("time-calendar");
const timeWeekdays = $("time-weekdays");
const timeDays = $("time-days");
const timePrev = $("time-prev");
const timeNext = $("time-next");
const timeCancel = $("time-cancel");
const timeApply = $("time-apply");

/* --- Settings --- */
const exportButton = $("export");
const importButton = $("import");
const importInput = $("import-input");
const cloudSave = $("cloud-save");
const cloudBox = $("cloud-box");
const cloudStatus = $("cloud-status");
const cloudKeyLine = $("cloud-key");
const cloudCopy = $("cloud-copy");
const restoreButton = $("restore");
const restoreBox = $("restore-box");
const restoreKey = $("restore-key");
const restoreApply = $("restore-apply");
const resetPreferencesButton = $("reset-preferences");
const deleteAllButton = $("delete-all");

/* --- Child --- */
const childPageTitle = $("child-page-title");
const childNone = $("child-none");
const childProfile = $("child-profile");
const childDetails = $("child-details");
const childDelete = $("child-delete");
const skillsList = $("skills");
const interestsList = $("interests");
const conditionDuration = $("condition-duration");
const conditionEnvironment = $("condition-environment");
const conditionIntensity = $("condition-intensity");
const conditionMaterials = $("condition-materials");
const conditionEffort = $("condition-effort");
const conditionMess = $("condition-mess");

/* --- Feedback --- */
const fbStatus = $("fb-status");
const fbStatusValue = $("fb-status-value");
const fbObserved = $("fb-observed");
const fbInterest = $("fb-interest");
const fbInterestValue = $("fb-interest-value");
const fbInterestField = $("fb-interest-field");
const fbDetails = $("fb-details");
const fbDifficulty = $("fb-difficulty");
const fbDifficultyValue = $("fb-difficulty-value");
const fbReasonField = $("fb-reason-field");
const fbReason = $("fb-reason");
const fbComment = $("fb-comment");
const fbDuration = $("fb-duration");
const fbDurationValue = $("fb-duration-value");
const fbTimer = $("fb-timer");
const fbChildrenField = $("fb-children-field");
const fbChildren = $("fb-children");
const activityDelete = $("activity-delete");

/* --- Search and create --- */
const searchInput = $("search");
const searchClear = $("search-clear");
const filterAreaChips = $("filter-area");
const filterAge = $("filter-age");
const filterAgeValue = $("filter-age-value");
const filterDuration = $("filter-duration");
const filterDurationValue = $("filter-duration-value");
const filterInterest = $("filter-interest");
const catalogueStatus = $("catalogue-status");
const activityList = $("activity-list");
const activityEmpty = $("activity-empty");
const searchBack = $("search-back");
const createCancel = $("create-cancel");
const createTitle = $("create-title");
const createDescription = $("create-description");
const createDuration = $("create-duration");
const createAgeMin = $("create-age-min");
const createAgeMax = $("create-age-max");
const createAgeMinValue = $("create-age-min-value");
const createAgeMaxValue = $("create-age-max-value");
const createInterests = $("create-interests");
const createEnvironment = $("create-environment");
const createDelete = $("create-delete");
const createAreasEl = $("create-areas");
const createInstructions = $("create-instructions");
const createSafety = $("create-safety");
const createSave = $("create-save");

/* --- Statistics --- */
const statsEmpty = $("stats-empty");
const statsContent = $("stats-content");
const statsPeriod = $("stats-period");
const statsRange = $("stats-range");
const rangeLabel = $("range-label");
const likedMode = $("liked-mode");
const chartTip = $("chart-tip");

/* --- Child form --- */
const childNameInput = $("child-name-input");
const childBirthInput = $("child-birth-input");
const childDueInput = $("child-due-input");
const childDueNote = $("child-due-note");
const childGender = $("child-gender");
const childWeightInput = $("child-weight-input");
const childCancel = $("child-cancel");

/* --- Overlay and modal --- */
const overlay = $("overlay");
const modal = $("modal");
const question = $("question");
const modalYes = $("modal-yes");
const modalNo = $("modal-no");

// ==========================================================================
// 6. LANGUAGE
// ==========================================================================

const translatePage = () => {
    document.documentElement.lang = LANG;
    document.title = S.appName;
    document.querySelector("[rel=manifest]").href = LANG === "ru" ? "manifest.ru.webmanifest" : "manifest.webmanifest";
    document.querySelector("[name=description]").content = S.welcomeTitle;

    const each = (selector, change) => document.querySelectorAll(selector).forEach(change);
    each("[data-i18n]", (node) => (node.textContent = S[node.dataset.i18n]));
    each("[data-i18n-aria-label]", (node) => node.setAttribute("aria-label", S[node.dataset.i18nAriaLabel]));
    each("[data-i18n-placeholder]", (node) => (node.placeholder = S[node.dataset.i18nPlaceholder]));
    each("[data-gender]", (node) => (node.textContent = S.genders[node.dataset.gender]));
};

// ==========================================================================
// 7. STORAGE
// ==========================================================================

const migrateDataVersion = (value) => {
    if (value.version >= DATA_VERSION) return false;
    if (value.version < 4) {
        // conclusions are no longer stored, they are counted from feedback; only manual interest marks are kept
        value.children.forEach((child) => {
            const marks = (value.preferences ?? []).filter((p) => p.childId === child.id && p.kind === "interest" && p.manual);
            child.interests = Object.fromEntries(marks.map((p) => [p.id, p.manual]));
            Object.assign(child.conditions, {effort: "either", mess: "either"});
        });
        value.activities.forEach((activity) => (activity.effort = 1));
        // one feedback per activity: the last one replaces the earlier ones
        value.feedback = value.feedback.filter((f, i, list) => list.findLastIndex((x) => x.recommendationId === f.recommendationId) === i);
        delete value.preferences;
    }
    // 5: the daily log is gone
    ["dailyLogs", "sleepTimer", "feedTimer", "tummyTimer"].forEach((key) => delete value[key]);
    value.version = DATA_VERSION;
    return true;
};

const emptyData = () => ({
    version: DATA_VERSION,
    children: [],
    activeChildId: null,
    recommendations: [],
    feedback: [],
    playTimer: null,
    favorites: [],
    settings: {},
    activities: [],
});

// Data of an older version is migrated here, based on data.version
const loadData = () => {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(OLD_STORAGE_KEY);
    try {
        data = {...emptyData(), ...JSON.parse(raw)};
        if (!Array.isArray(data.activities)) data.activities = [];
        if (migrateDataVersion(data)) saveData();
    } catch {
        // keep unreadable data aside instead of overwriting it
        localStorage.setItem(`${STORAGE_KEY}-unreadable-${Date.now()}`, raw);
        data = emptyData();
    }
};

const saveData = () => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        showMessage(S.storageError);
    }
};

const updateData = (change) => {
    change(data);
    saveData();
};

const postponeBackup = (days) => updateData((d) => (d.settings.backupDue = shiftDate(dateKey(), days)));

// The first reminder comes a month after the first record
const isBackupDue = () => {
    const first = data.feedback[0]?.createdAt;
    if (!first) return false;
    const {backupDue} = data.settings;
    return backupDue ? dateKey() >= backupDue : daysBetween(dateKey(new Date(first)), dateKey()) >= BACKUP_DAYS;
};

const exportData = () => {
    postponeBackup(BACKUP_DAYS);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: "application/json"}));
    el("a", {href: url, download: `kid-around-${dateKey()}.json`}).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Checks the fields the app relies on, so a broken file cannot replace working data
const isValidImport = (d) =>
    Number.isInteger(d?.version) &&
    d.version <= DATA_VERSION &&
    DATA_LISTS.every((key) => Array.isArray(d[key])) &&
    d.children.every((c) => c.id && c.name && DATE_PATTERN.test(c.birthDate) && (!c.dueDate || DATE_PATTERN.test(c.dueDate)) && Array.isArray(c.skills) && c.conditions) &&
    d.recommendations.every((r) => r.childId && r.activityId && DATE_PATTERN.test(r.date) && typeof r.createdAt === "string");

const importData = (imported) => {
    data = {...emptyData(), ...imported};
    if (!Array.isArray(data.activities)) data.activities = [];
    migrateDataVersion(data);
    if (!activeChild() && data.children.length) data.activeChildId = data.children[0].id;
    refreshCatalogue();
    saveData();
};

// Also removes the key of the copy on the server and the unreadable data kept by loadData
const deleteAllData = () => {
    Object.keys(localStorage)
        .filter((key) => key.startsWith(STORAGE_KEY))
        .forEach((key) => localStorage.removeItem(key));
    data = emptyData();
    saveData(); // otherwise the data of the previous version would come back
};

// ==========================================================================
// 8. UI COMPONENTS
// ==========================================================================

// Re-renders a group of buttons and keeps keyboard focus on the same position
const replaceButtons = (container, buttons) => {
    const focused = [...container.children].indexOf(document.activeElement);
    container.replaceChildren(...buttons);
    container.children[focused]?.focus();
};

// Buttons for single or multiple choice
const renderChoices = (container, options, labels, isSelected, onSelect, className = "tap chip") =>
    replaceButtons(
        container,
        options.map((option) => {
            const button = el("button", {
                type: "button",
                className: isSelected(option) ? `${className} selected` : className,
                textContent: labels[option],
                onclick: () => onSelect(option),
            });
            button.setAttribute("aria-pressed", String(isSelected(option)));
            return button;
        }),
    );

/* --- Segments --- */

const setSegment = (segment, value, attr) => {
    const buttons = [...segment.querySelectorAll("button")];
    const i = buttons.findIndex((button) => button.dataset[attr] === value);
    segment.style.setProperty("--n", String(buttons.length));
    segment.style.setProperty("--i", String(i));
    buttons.forEach((button, j) => {
        button.classList.toggle("active", j === i);
        button.setAttribute("aria-pressed", String(j === i));
    });
};

const onSegment = (segment, attr, callback) => {
    segment.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button || button.classList.contains("active")) return;
        setSegment(segment, button.dataset[attr], attr);
        callback(button.dataset[attr]);
    });
};

/* --- Sheets and modal --- */

const updateScrollLock = () => {
    const shouldLock = !!openedSheet || !modal.hidden;
    if (shouldLock === scrollLocked) return;
    scrollLocked = shouldLock;
    if (shouldLock) {
        lockedScrollY = window.scrollY;
        document.body.style.top = `-${lockedScrollY}px`;
        document.documentElement.classList.add("scroll-locked");
    } else {
        document.documentElement.classList.remove("scroll-locked");
        document.body.style.top = "";
        window.scrollTo(0, lockedScrollY);
    }
};

const openSheet = (sheet) => {
    closeSheet();
    openedSheet = sheet;
    overlay.classList.add("open");
    openedSheet.classList.add("open");
    updateScrollLock();
};

const closeSheet = () => {
    if (!openedSheet) return;
    openedSheet.classList.remove("open");
    overlay.classList.remove("open");
    openedSheet = null;
    updateScrollLock();
};

overlay.onclick = closeSheet;

const showModal = (text, onYes = null, yesLabel = "OK") => {
    question.textContent = text;
    onModalYes = onYes;
    modalYes.textContent = yesLabel;
    show(modalNo, !!onYes);
    modal.hidden = false;
    modal.querySelector(".dialog").scrollTop = 0;
    updateScrollLock();
};

const showMessage = (text) => showModal(text);
const confirmDelete = (text, onYes) => showModal(text, onYes, S.delete);

const closeModal = () => {
    modal.hidden = true;
    onModalYes = null;
    updateScrollLock();
};

modalYes.onclick = () => {
    const callback = onModalYes;
    closeModal();
    callback?.();
};
modalNo.onclick = closeModal;
modal.onclick = (event) => {
    if (event.target === modal) closeModal();
};

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!modal.hidden) closeModal();
    else if (openedSheet) closeSheet();
});

// ==========================================================================
// 9. PROFILE
// ==========================================================================

const activeChild = () => data.children.find((c) => c.id === data.activeChildId);

const createChild = (fields) =>
    updateData((d) => {
        const time = now();
        const child = {
            id: uid(),
            ...fields,
            createdAt: time,
            updatedAt: time,
            skills: [],
            interests: {},
            conditions: {duration: 0, materials: [], environment: "either", intensity: "either", effort: "either", mess: "either"},
        };
        d.children.push(child);
        d.activeChildId = child.id;
    });

const editChild = (child, fields) => updateData(() => Object.assign(child, fields, {updatedAt: now()}));

const deleteChild = (id) =>
    updateData((d) => {
        const other = (item) => item.childId !== id;
        d.children = d.children.filter((c) => c.id !== id);
        d.recommendations = d.recommendations.filter(other);
        d.feedback = d.feedback.filter(other);
        d.activeChildId = d.children[0]?.id ?? null;
    });

const skillLevel = (child, id) => child.skills.find((s) => s.id === id)?.level ?? "unknown";

const setSkillLevel = (child, id, level) =>
    editChild(child, {skills: [...child.skills.filter((s) => s.id !== id), {id, level, updatedAt: now()}]});

const setCondition = (child, key, value) => editChild(child, {conditions: {...child.conditions, [key]: value}});

const toggleInterest = (child, tag) => {
    const mark = child.interests[tag];
    editChild(child, {interests: {...child.interests, [tag]: mark ? NEXT_MANUAL[mark] : "like"}});
};

const selectChild = (id) => {
    updateData((d) => (d.activeChildId = id));
    childFormNew = false;
    render();
};

const isFavorite = (activity) => data.favorites.includes(activity.id);

// ==========================================================================
// 10. CATALOGUE
// ==========================================================================

const refreshCatalogue = () => {
    catalogue = [...catalogueBase, ...data.activities];
};

const loadCatalogue = async () => {
    try {
        const list = await (await fetch(CATALOGUE_URL)).json();
        catalogueBase = list.map(({ru, en, ...activity}) => ({...activity, ...{ru, en}[LANG]}));
        refreshCatalogue();
    } catch {
        catalogueError = true;
    }
};

const findActivity = (id) => catalogue.find((a) => a.id === id);

// Deleted own activities stay only for the history
const isAvailable = (activity) => !!activity && !activity.deleted;

// Values from the list that activities for this age use, plus the ones already chosen.
// Keeps the skills, interests and materials of a baby away from a five-year-old and vice versa.
const relevantFor = (months, key, list, chosen = []) => {
    const age = Math.min(months, Math.max(...catalogue.map((a) => a.ageMaxMonths)));
    const used = new Set(
        catalogue
            .filter((a) => isAvailable(a) && a.ageMinMonths <= age + 3 && a.ageMaxMonths >= age)
            .flatMap((a) => a[key]),
    );
    return list.filter((value) => used.has(value) || chosen.includes(value));
};

// ==========================================================================
// 11. RECOMMENDATIONS
// ==========================================================================

const tagsOf = (a) => [...a.areas, ...a.skillTags, ...a.interestTags];

// Share of common tags: 1 for the same activity, 0 for unrelated ones
const similarity = (a, b) => {
    const tags = new Set(tagsOf(a));
    const other = tagsOf(b);
    const common = other.filter((tag) => tags.has(tag)).length;
    return common / (tags.size + other.length - common);
};

/* --- Step 1: filter --- */

const conditionsNow = (child) => Object.assign({}, child.conditions, ...quick.map((key) => QUICK_CONDITIONS[key]));

const fitsConditions = (a, {environment, intensity, effort, mess, maxDuration}) =>
    (!maxDuration || a.duration <= maxDuration) &&
    (effort === "either" || a.effort === 1) &&
    (mess === "either" || !a.messy) &&
    (environment === "either" || a.environment === "either" || a.environment === environment) &&
    (intensity === "either" || a.intensity === intensity);

const isInSeason = (a, date) => !a.season || SEASON_MONTHS[a.season].includes(parseDate(date).getMonth());

const isEligible = (a, child, months, date) =>
    isAvailable(a) && isInSeason(a, date) && months >= a.ageMinMonths && months <= a.ageMaxMonths && fitsConditions(a, conditionsNow(child));

/* --- Step 2: score --- */

// What feedback says about the child: {interest: {music: 25}, activity: {...}, difficulty: {...}}, scores in -100…100.
// Only explicit observations count: lack of time, materials or mood says nothing about interest.
// Counted anew each time, so an edited or deleted record changes the conclusions too.
const learnedPreferences = (child) => {
    const prefs = {interest: {}, activity: {}, difficulty: {}};
    data.feedback
        .filter((f) => f.childId === child.id && f.createdAt > (child.learnFrom ?? ""))
        .forEach(({activityId, date, interest, difficulty, reason}) => {
            const activity = findActivity(activityId);
            if (!activity) return;
            const fade = 0.5 ** (Math.max(0, daysBetween(date ?? dateKey(), dateKey())) / HALF_LIFE_DAYS);
            const add = (kind, id, points) =>
                (prefs[kind][id] = clamp((prefs[kind][id] ?? 0) + points * fade, -100, 100));
            const score = INTEREST_SCORE[interest];
            if (score) {
                activity.interestTags.forEach((tag) => add("interest", tag, score * PREFERENCE_STEP));
                add("activity", activityId, score * PREFERENCE_STEP);
            }
            if (reason === "not_suitable") add("activity", activityId, -PREFERENCE_STEP);
            const shift = DIFFICULTY_SIGN[difficulty];
            if (shift) activity.areas.forEach((area) => add("difficulty", area, shift * DIFFICULTY_STEP));
        });
    return prefs;
};

// The same with manual interest marks on top
const preferencesOf = (child) => {
    const prefs = learnedPreferences(child);
    Object.entries(child.interests).forEach(([tag, mark]) => {
        if (mark) prefs.interest[tag] = MANUAL_SCORE[mark];
    });
    return prefs;
};

// Activities aimed at the middle of the age range fit best
const ageFit = (a, months) => {
    const center = (a.ageMinMonths + a.ageMaxMonths) / 2;
    const half = (a.ageMaxMonths - a.ageMinMonths) / 2 || 1;
    return 100 - 40 * Math.min(1, Math.abs(months - center) / half);
};

// Relevance of the activity's skills plus how well its difficulty suits the observed levels.
// "Too easy" and "too hard" feedback shifts the suitable difficulty per area.
const skillFit = (a, child, prefs) => {
    const levels = a.skillTags.map((id) => skillLevel(child, id));
    const relevance = levels.length ? average(levels.map((level) => SKILL_RELEVANCE[level])) : SKILL_RELEVANCE.unknown;
    const known = levels.filter((level) => level !== "unknown");
    const base = known.length ? average(known.map((level) => SKILL_DIFFICULTY[level])) : DIFFICULTY_LEVEL.medium;
    const shift = average(a.areas.map((area) => prefs.difficulty[area] ?? 0)) / 100;
    const difficultyFit = Math.max(0, 100 - 40 * Math.abs(DIFFICULTY_LEVEL[a.difficulty] - base - shift));
    return (relevance + difficultyFit) / 2;
};

const interestFit = (a, prefs) =>
    a.interestTags.length ? 50 + average(a.interestTags.map((tag) => prefs.interest[tag] ?? 0)) / 2 : 50;

// Liked and disliked activities raise and lower similar ones: the more similar, the stronger
const feedbackFit = (a, prefs) => {
    let total = 0;
    let weight = 0;
    for (const [id, score] of Object.entries(prefs.activity)) {
        const other = findActivity(id);
        if (!other) continue;
        const w = similarity(a, other);
        total += w * score;
        weight += w;
    }
    return 50 + total / Math.max(1, weight) / 2;
};

// Areas that got less attention recently score higher
const diversity = (a, areaCounts) => {
    const max = Math.max(1, ...Object.values(areaCounts));
    return 100 - 100 * average(a.areas.map((area) => (areaCounts[area] ?? 0) / max));
};

const practicalFit = (a, {duration, materials}) => {
    const time = !duration || a.duration <= duration ? 100 : Math.max(0, 100 - 10 * (a.duration - duration));
    const available = a.materials.filter((m) => materials.includes(m)).length;
    // materials the parent has not listed are unknown rather than missing
    const things = !a.materials.length ? 100 : materials.length ? (100 * available) / a.materials.length : 70;
    return (time + things) / 2;
};

/* --- Step 3: repetition and novelty --- */

const repetitionPenalty = (a, recent) =>
    sum(
        recent.map(({activity, daysAgo}) => {
            const fade = 1 - daysAgo / (HISTORY_DAYS + 1);
            return fade * (activity === a ? SAME_ACTIVITY_PENALTY : SIMILAR_ACTIVITY_PENALTY * similarity(a, activity));
        }),
    );

const scoreActivity = (a, ctx) => {
    const fits = {
        age: ageFit(a, ctx.months),
        skill: skillFit(a, ctx.child, ctx.prefs),
        interest: interestFit(a, ctx.prefs),
        feedback: feedbackFit(a, ctx.prefs),
        diversity: diversity(a, ctx.areaCounts),
        practical: practicalFit(a, ctx.child.conditions),
    };
    const weighted = sum(Object.entries(RECOMMENDATION_WEIGHTS).map(([key, weight]) => fits[key] * weight));
    const novelty = ctx.shownIds.has(a.id) ? 0 : NOVELTY_BONUS;
    const explore = a.interestTags.some((tag) => !(tag in ctx.prefs.interest)) ? EXPLORE_BONUS : 0;
    const favorite = isFavorite(a) ? FAVORITE_BONUS : 0;
    return weighted - repetitionPenalty(a, ctx.recent) + novelty + explore + favorite;
};

// Eligible activities, best first. Replaced recommendations do not count as shown.
const rankActivities = (child, date, excludeIds = new Set()) => {
    const months = childMonths(child, date);
    const shown = data.recommendations.filter((r) => r.childId === child.id && r.status !== "replaced");
    const recent = shown
        .map((r) => ({activity: findActivity(r.activityId), daysAgo: daysBetween(r.date, date)}))
        .filter((r) => r.activity && r.daysAgo >= 0 && r.daysAgo <= HISTORY_DAYS);
    const areaCounts = {};
    recent.forEach((r) => r.activity.areas.forEach((area) => (areaCounts[area] = (areaCounts[area] ?? 0) + 1)));
    const ctx = {
        child,
        months,
        recent,
        areaCounts,
        prefs: preferencesOf(child),
        shownIds: new Set(shown.map((r) => r.activityId)),
    };
    return catalogue
        .filter((a) => isEligible(a, child, months, date) && !excludeIds.has(a.id))
        .map((activity) => ({activity, score: scoreActivity(activity, ctx)}))
        .sort((x, y) => y.score - x.score);
};

// Why this activity suits the child, the two strongest reasons
const reasonsFor = (a, child) => {
    const {interest} = preferencesOf(child);
    const liked = a.interestTags.filter((tag) => interest[tag] >= INFERRED_HINT);
    const skill = a.skillTags.find((id) => ["emerging", "developing"].includes(skillLevel(child, id)));
    const recentAreas = diaryEntries(child.id)
        .filter((entry) => entry.performed && daysBetween(entry.date, dateKey()) <= HISTORY_DAYS)
        .flatMap((entry) => entry.activity?.areas ?? []);
    const missed = recentAreas.length && a.areas.find((area) => !recentAreas.includes(area));
    return [
        isFavorite(a) && S.why.favorite,
        liked.length && S.why.likes(phrase(liked.map((tag) => S.interests[tag]))),
        skill && S.why.skill(S.skills[skill]),
        missed && S.why.area(S.areas[missed]),
        a.season && S.why.season,
    ]
        .filter(Boolean)
        .slice(0, 2);
};

/* --- Daily recommendation --- */

const recommendationsOn = (childId, date) =>
    data.recommendations.filter((r) => r.childId === childId && r.date === date);

// The best activity not shown on this day; when all have been shown, the one shown longest ago,
// so the ideas go round in a circle
const pickActivity = (child, date, excludeId) => {
    const shown = recommendationsOn(child.id, date).map((r) => r.activityId);
    const ranked = rankActivities(child, date, new Set([excludeId])).map(({activity}) => activity.id);
    ranked.sort((x, y) => shown.lastIndexOf(x) - shown.lastIndexOf(y));
    return findActivity(ranked[0]);
};

const setStatus = (rec, status) => {
    if (data.playTimer?.recId === rec.id) data.playTimer = null;
    Object.assign(rec, {status, updatedAt: now()});
};

const addRecommendation = (childId, date, activity) => {
    const time = now();
    const rec = {id: uid(), childId, date, activityId: activity.id, status: "recommended", createdAt: time, updatedAt: time};
    data.recommendations.push(rec);
    return rec;
};

// An idea is kept until the parent asks for another one or saves feedback; after that comes the next one
const recommendationForDate = (child, date) => {
    const todays = recommendationsOn(child.id, date);
    const current = todays.findLast((r) => r.status === "recommended");
    if (current && isAvailable(findActivity(current.activityId))) return current;
    // the activity has been deleted
    if (current) setStatus(current, "replaced");
    const activity = pickActivity(child, date);
    const rec = activity ? addRecommendation(child.id, date, activity) : null;
    if (current || rec) saveData();
    return rec;
};

// The replaced recommendation stays in history and is not a negative evaluation.
const replaceRecommendation = (child, current) => {
    const activity = pickActivity(child, current.date, current.activityId);
    if (!activity) return false;
    updateData(() => {
        if (!FINISHED.includes(current.status)) setStatus(current, "replaced");
        addRecommendation(child.id, current.date, activity);
    });
    return true;
};

// ==========================================================================
// 12. FEEDBACK
// ==========================================================================

const feedbackFor = (recId) => data.feedback.find((f) => f.recommendationId === recId);

const saveFeedback = (rec, fields) =>
    updateData((d) => {
        const saved = feedbackFor(rec.id);
        d.feedback = d.feedback.filter((f) => f !== saved);
        d.feedback.push({
            id: uid(),
            childId: rec.childId,
            activityId: rec.activityId,
            recommendationId: rec.id,
            date: rec.date,
            ...fields,
            createdAt: saved?.createdAt ?? now(),
        });
        setStatus(rec, fields.status === "skipped" ? "not_completed" : fields.status);
    });

const deleteEntry = (rec) =>
    updateData((d) => {
        d.recommendations = d.recommendations.filter((r) => r !== rec);
        d.feedback = d.feedback.filter((f) => f.recommendationId !== rec.id);
    });

// Forgets what was learned from feedback. History and manual interest marks stay.
const resetInferredPreferences = (child) => updateData(() => (child.learnFrom = now()));

// ==========================================================================
// 13. HEADER
// ==========================================================================

const renderHeader = () => {
    const child = activeChild();
    const childPage = currentPage === "child";
    const visible = childPage || (!!child && !["search", "create", "settings"].includes(currentPage));
    show(header, visible);
    if (!visible) return;

    header.classList.toggle("with-close", currentPage === "activity");
    show(topSelected, !childPage);
    show(topChildren, childPage);

    if (childPage) {
        plus.classList.toggle("active", childFormNew);
        renderChoices(
            childNames,
            data.children.map(({id}) => id),
            Object.fromEntries(data.children.map(({id, name}) => [id, name])),
            (id) => !childFormNew && id === data.activeChildId,
            selectChild,
        );
        return;
    }

    childSelect.querySelector(".select-value").textContent = child.name;
    childAge.textContent =
        formatAge(child.birthDate) + (isCorrected(child) ? ` (${S.corrected(ageLabel(childMonths(child)))})` : "");
};

header.onclick = (event) => {
    if (event.target.closest("button, a, input, textarea, select")) return;
    if (currentPage === "calendar" || currentPage === "stats") renderPage("child");
};

childSelect.onclick = () => {
    if (data.children.length < 2) return;
    const index = data.children.indexOf(activeChild());
    selectChild(data.children[(index + 1) % data.children.length].id);
};

// ==========================================================================
// 14. CALENDAR AND ACTIVITY
// ==========================================================================

// Records from an old version may have no time
const timeOf = ({time, createdAt}) => time || (Date.parse(createdAt) ? timeKey(new Date(createdAt)) : "");

// Records of the child with feedback, from the oldest to the newest
const diaryEntries = (childId) =>
    data.recommendations
        .filter((rec) => rec.childId === childId && feedbackFor(rec.id))
        .map((rec) => {
            const feedback = feedbackFor(rec.id);
            const activity = findActivity(rec.activityId);
            return {
                rec,
                feedback,
                activity,
                date: feedback.date ?? rec.date,
                time: timeOf(feedback),
                duration: feedback.duration ?? activity?.duration ?? 0,
                performed: PERFORMED.includes(feedback.status),
            };
        })
        .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.rec.createdAt.localeCompare(b.rec.createdAt));

const totalMinutes = (entries) => sum(entries.map((entry) => entry.duration));

const areaWeights = (entries) => {
    const weights = {};
    entries.forEach((entry) => {
        const areas = entry.activity?.areas ?? [];
        if (!areas.length) return;
        const share = entry.duration / areas.length;
        areas.forEach((area) => (weights[area] = (weights[area] ?? 0) + share));
    });
    return weights;
};

const dominantArea = (entries) =>
    Object.entries(areaWeights(entries)).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

// An older child is the one case the generic explanation does not cover
const emptyReason = (child) => {
    const maxAge = Math.max(...catalogue.map((a) => a.ageMaxMonths));
    return childMonths(child) > maxAge ? S.noActivityForAge(ageText(maxAge)) : S.noActivityText;
};

const diaryBadge = (text, tone) => el("span", {className: `badge ${tone}`, textContent: text});

const diaryItem = ({rec, feedback, activity, duration, performed}) =>
    el(
        "div",
        {
            className: "entry",
            onclick: () => {
                editingRecId = rec.id;
                activityDate = selectedDate;
                renderPage("activity");
            },
        },
        el(
            "div",
            {className: "row between gap-10"},
            el("span", {className: "entry-title", textContent: activity?.title ?? S.unknownActivity}),
            el("span", {className: "help small", textContent: minutesText(duration)}),
        ),
        el(
            "div",
            {className: "chips"},
            diaryBadge(S.feedbackStatuses[feedback.status], performed ? "good" : "bad"),
            INTEREST_SCORE[feedback.interest] > 0 && diaryBadge(S.interestFeedback[feedback.interest], "good"),
            feedback.difficulty === "appropriate" && diaryBadge(S.difficultyFeedback.appropriate, "good"),
            feedback.reason && diaryBadge(S.reasons[feedback.reason], "warn"),
        ),
        feedback.comment && el("span", {className: "help small entry-quote", textContent: `«${feedback.comment}»`}),
    );

const weekdayNames = () => S.weekdaysShort.map((day) => el("span", {textContent: day}));

// Cells of a month: empty ones before the first day, then a node for each day
const monthCells = (month, dayNode) => {
    const first = dateKey(monthStart(month));
    return [
        ...Array.from({length: weekdayOf(first)}, () => el("span", {className: "calendar-empty"})),
        ...Array.from({length: daysInMonth(month.getFullYear(), month.getMonth())}, (_, i) => dayNode(shiftDate(first, i))),
    ];
};

// The circle of a day has the color of its main area and grows with the time played
const getCalendarPage = (delta, entries) => {
    const month = monthStart(calendarMonth, delta);
    const performed = entries.filter((entry) => entry.performed && entry.date.slice(0, 7) === dateKey(month).slice(0, 7));
    const performedOn = (date) => performed.filter((entry) => entry.date === date);
    const maxTotal = Math.max(1, ...performed.map(({date}) => totalMinutes(performedOn(date))));
    const today = dateKey();

    const arrow = (name, label, step) => {
        const button = toolButton(name, label, () => {
            calendarMonth = monthStart(calendarMonth, step);
            renderCalendar();
        });
        button.className = name;
        return button;
    };

    const dayButton = (date) => {
        const list = performedOn(date);
        const total = totalMinutes(list);
        const size = Math.round(16 + 20 * (total / maxTotal));
        const button = el(
            "button",
            {
                type: "button",
                className: date === selectedDate ? "selected" : "",
                onclick: () => {
                    selectedDate = date;
                    renderCalendar();
                },
            },
            el("span", {
                className: date === today ? "today" : date > today ? "future" : "",
                textContent: Number(date.slice(8)),
            }),
            list.length > 0 &&
                el("i", {style: `width:${size}px;height:${size}px;background:${AREA_COLORS[dominantArea(list)]}`}),
        );
        button.setAttribute(
            "aria-label",
            `${formatDate(date, {day: "numeric", month: "long"})}: ${S.calendarDay(list.length, total)}`,
        );
        return button;
    };

    return el(
        "div",
        {className: "calendar"},
        el(
            "h2",
            {},
            arrow("prev", S.previousMonth, -1),
            el("span", {className: "big", textContent: monthTitle(month)}),
            arrow("next", S.nextMonth, 1),
        ),
        el("div", {className: "days"}, ...weekdayNames(), ...monthCells(month, dayButton)),
    );
};

const renderCalendar = () => {
    selectedDate ||= dateKey();
    const child = activeChild();
    show(calendarWelcome, !child);
    show(calendarMain, !!child);
    show(backup, isBackupDue());
    if (!child) return;

    const entries = diaryEntries(child.id);
    const dayList = entries.filter((entry) => entry.date === selectedDate);
    calendarEl.replaceChildren(getCalendarPage(0, entries));
    chosenDay.textContent = formatDate(selectedDate, {day: "numeric", month: "long"});
    dayEntries.replaceChildren(
        ...(dayList.length
            ? dayList.map(diaryItem)
            : [el("div", {className: "small help center", textContent: S.calendarEmpty})]),
    );
};

backupSave.onclick = () => {
    exportData();
    renderCalendar();
};

backupLater.onclick = () => {
    postponeBackup(BACKUP_SNOOZE_DAYS);
    renderCalendar();
};

const formatTimerElapsed = (start, end) => {
    const seconds = Math.max(0, Math.floor((end - start) / 1000));
    return seconds < 3600
        ? `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
        : `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}`;
};

// --- Swipe between months ---

let startX = null;
let dragging = false;
let shift = 0;
let delta = 0;
let width = 0;

const MIN_SHIFT = 10;
const MAX_SHIFT = 40;

const renderCalendars = () => {
    const entries = diaryEntries(activeChild().id);
    width = calendarEl.clientWidth + 30;
    calendars.style.setProperty("--width", `${calendarEl.clientWidth}px`);
    calendars.replaceChildren(...[-1, 0, 1].map((step) => getCalendarPage(step, entries)));
    calendarEl.replaceChildren(calendars);
    calendars.style.transition = "none";
    calendars.style.transform = `translateX(-${width}px)`;
};

calendars.addEventListener("transitionend", () => {
    calendarMonth = monthStart(calendarMonth, delta);
    renderCalendar();
});

calendarEl.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
    delta = 0;
    dragging = false;
});

calendarEl.addEventListener("pointermove", (event) => {
    if (startX === null) return;

    shift = event.clientX - startX;

    if (!dragging) {
        if (Math.abs(shift) < MIN_SHIFT) return;
        dragging = true;

        delta = shift > 0 ? -1 : 1;
        startX -= delta * MIN_SHIFT;
        shift += delta * MIN_SHIFT;

        renderCalendars();
        calendarEl.setPointerCapture(event.pointerId);
    }
    calendars.style.transform = `translateX(${shift - width}px)`;
});

const stopDragging = () => {
    if (startX === null) return;
    startX = null;

    if (!dragging) return;
    dragging = false;

    delta = Math.abs(shift) > MAX_SHIFT ? (shift > 0 ? -1 : 1) : 0;

    calendars.style.transition = "transform 0.2s ease";
    calendars.style.transform = `translateX(-${width + delta * width}px)`;
};

calendarEl.addEventListener("pointerup", stopDragging);
calendarEl.addEventListener("pointercancel", stopDragging);

// --- Activity ---

const setFeedbackDuration = (minutes) => {
    fbDuration.max = Math.max(60, minutes);
    setRange(fbDuration, minutes);
    fbDurationValue.textContent = minutesText(minutes);
};

const renderQuickConditions = () =>
    renderChoices(quickConditions, Object.keys(QUICK_CONDITIONS), S.quick, (key) => quick.includes(key), toggleQuick);

// An idea that does not fit the new conditions is replaced at once
const toggleQuick = (key) => {
    const before = quick;
    quick = toggle(quick, key);
    const child = activeChild();
    const fits = !todayRec || fitsConditions(findActivity(todayRec.activityId), conditionsNow(child));
    if (!fits && !replaceRecommendation(child, todayRec)) {
        quick = before;
        showMessage(S.quickEmpty);
    }
    renderActivity();
};

// Opens the question about how it went; the details are open for a saved record
const openFeedback = (withDetails) => {
    hide(playActions);
    show(feedbackForm);
    show(activityConfirm);
    fbDetails.open = withDetails;
    renderFeedbackForm();
    fbInterestField.scrollIntoView({block: "nearest"}); // above the save button, see scroll-margin
};

played.onclick = () => openFeedback(false);
fbDetails.ontoggle = () => resizeComment();

// The timer of the shown activity; it survives closing the app
const renderPlayTimer = () => {
    const {recId, start} = data.playTimer ?? {};
    const running = !!todayRec && recId === todayRec.id;
    fbTimer.classList.toggle("selected", running);
    show(played, !running);
    fbTimer.textContent = running ? `${S.stop} ${formatTimerElapsed(new Date(start), new Date())}` : S.startTimer;
};

fbTimer.onclick = () => {
    if (data.playTimer?.recId !== todayRec.id) {
        updateData((d) => (d.playTimer = {recId: todayRec.id, start: now()}));
    } else {
        setFeedbackDuration(Math.max(1, Math.round((Date.now() - new Date(data.playTimer.start)) / 60000)));
        updateData((d) => (d.playTimer = null));
        openFeedback(false);
    }
    renderPlayTimer();
};

const resetFeedback = (activity) => {
    const saved = feedbackFor(todayRec.id);
    draftRecId = todayRec.id;
    draft = {
        date: saved?.date ?? todayRec.date,
        time: (saved && timeOf(saved)) || timeKey(),
        status: saved?.status ?? "completed",
        interest: saved?.interest ?? "liked",
        difficulty: saved?.difficulty ?? "not_observed",
        reason: saved?.reason ?? null,
        children: [todayRec.childId],
    };
    fbComment.value = saved?.comment ?? "";
    setFeedbackDuration(saved?.duration ?? activity.duration);
    hide(feedbackForm, activityConfirm);
    show(playActions);
    if (saved) openFeedback(true);
};

// The record opened from the calendar or the idea for the chosen day
const currentRecommendation = (child) => {
    const edited = data.recommendations.find((rec) => rec.id === editingRecId && rec.childId === child.id);
    if (!edited) editingRecId = null;
    if (edited || catalogueError) return edited;
    return recommendationForDate(child, activityDate || selectedDate || dateKey());
};

// An activity from a link can be read without a profile
const renderActivity = () => {
    const child = activeChild();
    const shared = !!sharedActivity;
    todayRec = child && !shared ? currentRecommendation(child) : null;
    const activity = sharedActivity ?? findActivity(todayRec?.activityId);
    if (!activity) todayRec = null;
    const saved = !!todayRec && !!feedbackFor(todayRec.id);

    show(activityWelcome, !child && !shared);
    show(activityMain, !!child || shared);
    show(activityInput, !shared);
    show(quickConditions, !shared && !saved);
    show(sharedActions, shared);
    show(sharedPlay, !!child);
    show(sharedAddChild, !child);
    show(activityNoResult, !activity);
    show(activityDelete, saved);
    sharedNote.textContent = child ? "" : S.welcomeText;
    renderActivitySuggestions();
    renderQuickConditions();

    const reasons = todayRec && !saved ? reasonsFor(activity, child) : [];
    activityHead.replaceChildren(...(activity ? activityHeadContent(activity, reasons) : []));
    activityBody.replaceChildren(...(activity ? activityContent(activity) : []));

    if (!todayRec) {
        draftRecId = null;
        hide(playActions, feedbackForm, activityConfirm);
        if (child) activityNoResult.textContent = catalogueError ? S.catalogueError : emptyReason(child);
        return;
    }
    if (todayRec.id !== draftRecId) resetFeedback(activity);
    renderFeedbackForm();
    renderPlayTimer();
};

const setActivityName = (name) => {
    activityName.value = name;
    show(activityNameClear, !!name);
    renderActivitySuggestions();
};

const chooseActivity = (activity) => {
    const child = activeChild();
    if (!todayRec || todayRec.childId !== child.id || todayRec.activityId !== activity.id) {
        updateData((d) => {
            if (todayRec?.childId === child.id && !FINISHED.includes(todayRec.status)) {
                setStatus(todayRec, "replaced");
            }
            todayRec = addRecommendation(child.id, activityDate || todayRec?.date || selectedDate || dateKey(), activity);
        });
    }
    editingRecId = null;
    setActivityName("");
    renderPage("activity");
};

// A row of a list of activities
const activityButton = (activity, className, ...children) =>
    el(
        "button",
        {type: "button", className: `entry ${className}`, onclick: () => chooseActivity(activity)},
        el("span", {className: "entry-title", textContent: activity.title}),
        el("span", {className: "help small", textContent: phrase([ageRangeText(activity), minutesText(activity.duration)])}),
        ...children,
    );

// Only what suits the child now: by age, season, the profile and the chosen conditions, best first
const renderActivitySuggestions = () => {
    const query = activityName.value;
    const child = activeChild();
    if (!child || !wordsOf(query).length) return activitySuggestions.replaceChildren();
    const rows = rankActivities(child, activityDate || selectedDate || dateKey())
        .filter(({activity}) => matchesQuery(activity.title, query))
        .slice(0, 5)
        .map(({activity}) => activityButton(activity, "suggestion"));
    activitySuggestions.replaceChildren(...(rows.length ? rows : [el("p", {className: "help small", textContent: S.nameNotFound})]));
};

activityName.addEventListener(
    "input",
    debounce(() => setActivityName(activityName.value), 120),
);

activityNameClear.onclick = () => {
    setActivityName("");
    activityName.focus();
};

activitySearch.onclick = () => {
    ageFilter = null;
    renderPage("search");
    searchInput.focus();
};

activityAdd.onclick = () => openCreateForm();

activityRefresh.onclick = () => {
    const child = activeChild();
    activityDate = todayRec?.date || activityDate || selectedDate || dateKey();
    editingRecId = null;
    if (todayRec && !replaceRecommendation(child, todayRec)) showMessage(S.noAlternative);
    renderActivity();
};

// --- Feedback ---

// A value that is not on the scale (an old record without an answer) puts the slider in the middle
const renderRating = (input, output, key, values, labels) => {
    const index = values.indexOf(draft[key]);
    setRange(input, index < 0 ? input.max / 2 : index);
    output.textContent = labels[draft[key]];
};

const resizeComment = () => {
    fbComment.style.height = "auto";
    fbComment.style.height = `${fbComment.scrollHeight}px`;
};

// Children who played together get the same record; offered only for a new one
const renderFeedbackChildren = () => {
    const {ageMinMonths} = findActivity(todayRec.activityId);
    const others = data.children.filter(
        (c) => c.id === todayRec.childId || childMonths(c, draft.date) >= ageMinMonths,
    );
    show(fbChildrenField, others.length > 1 && draft.status !== "skipped" && !feedbackFor(todayRec.id));
    renderChoices(
        fbChildren,
        others.map((c) => c.id),
        Object.fromEntries(others.map((c) => [c.id, c.name])),
        (id) => draft.children.includes(id),
        (id) => {
            if (id !== todayRec.childId) draft.children = toggle(draft.children, id);
            renderFeedbackForm();
        },
    );
};

const renderFeedbackForm = () => {
    renderRating(fbStatus, fbStatusValue, "status", FEEDBACK_STATUSES, S.feedbackStatuses);
    renderRating(fbInterest, fbInterestValue, "interest", FEEDBACK_INTERESTS, S.interestFeedback);
    renderRating(fbDifficulty, fbDifficultyValue, "difficulty", FEEDBACK_DIFFICULTIES, S.difficultyFeedback);
    renderChoices(fbReason, REASONS, S.reasons, (v) => v === draft.reason, (value) => {
        draft.reason = value;
        renderFeedbackForm();
    });
    renderFeedbackChildren();
    show(fbObserved, draft.status !== "skipped");
    show(fbInterestField, draft.status !== "skipped");
    show(fbReasonField, NEEDS_REASON.includes(draft.status));
    fbDateValue.textContent = shortDate(draft.date);
    fbTimeValue.textContent = draft.time;
    resizeComment();
};

const bindRating = (input, values, key) => {
    const rate = () => {
        draft[key] = values[+input.value];
        renderFeedbackForm();
    };
    input.addEventListener("input", rate);
    input.addEventListener("click", rate); // a tap on the current position gives no input event
};

bindRating(fbStatus, FEEDBACK_STATUSES, "status");
bindRating(fbInterest, FEEDBACK_INTERESTS, "interest");
bindRating(fbDifficulty, FEEDBACK_DIFFICULTIES, "difficulty");
fbDuration.addEventListener("input", () => setFeedbackDuration(Number(fbDuration.value)));
fbComment.addEventListener("input", resizeComment);

const closeActivityPage = () => {
    editingRecId = null;
    activityDate = null;
    draftRecId = null;
    renderPage("calendar");
};

const saveFeedbackForm = () => {
    const skipped = draft.status === "skipped";
    const fields = {
        date: draft.date,
        time: draft.time,
        status: draft.status,
        interest: skipped ? "not_observed" : draft.interest,
        difficulty: skipped ? "not_observed" : draft.difficulty,
        reason: NEEDS_REASON.includes(draft.status) ? draft.reason : null,
        duration: Number(fbDuration.value),
        comment: fbComment.value.trim() || null,
    };
    const activity = findActivity(todayRec.activityId);
    const others = skipped ? [] : draft.children.filter((id) => id !== todayRec.childId);
    saveFeedback(todayRec, fields);
    others.forEach((id) => saveFeedback(addRecommendation(id, draft.date, activity), fields));
    navigator.storage?.persist?.(); // asks the browser not to clear the data by itself
    selectedDate = draft.date;
    calendarMonth = parseDate(draft.date);
    closeActivityPage();
};

activityDelete.onclick = () =>
    confirmDelete(S.deleteEntryQuestion, () => {
        deleteEntry(todayRec);
        closeActivityPage();
    });

activityConfirm.onclick = saveFeedbackForm;
activityCancel.onclick = closeActivityPage;

// --- Time picker ---

const CX = 125;
const CY = 125;
const R_OUT = 100;
const R_IN = 70;
const HAND_RADIUS = 16;

const hourLabels = (from) => Array.from({length: 12}, (_, i) => from + i);
const minuteLabels = Array.from({length: 12}, (_, i) => pad(i * 5));

let timeUpdate = null;
let timeAdd = null;
let timeDate = ""; // YYYY-MM-DD
let timeMonth = new Date();
let timeHour = 0;
let timeMinute = 0;

const setTimeDay = () => (timeDayButton.textContent = shortDate(timeDate));
const setTimeHour = () => (timeHourButton.textContent = pad(timeHour));
const setTimeMinute = () => (timeMinuteButton.textContent = pad(timeMinute));

const updateHand = (angle, radius) => {
    const x = CX + radius * Math.cos(angle);
    const y = CY + radius * Math.sin(angle);
    hand.style.left = `${x - HAND_RADIUS}px`;
    hand.style.top = `${y - HAND_RADIUS}px`;
    line.style.width = `${radius}px`;
    line.style.transform = `rotate(${angle}rad)`;
    white.style.clipPath = `circle(${HAND_RADIUS}px at ${x}px ${y}px)`;
};

const showMinute = () => updateHand((timeMinute / 30 - 0.5) * Math.PI, R_OUT);
const showHour = () => updateHand((timeHour / 6 - 0.5) * Math.PI, timeHour >= 12 ? R_IN : R_OUT);

const createTicks = (labels, radius) =>
    labels
        .map((label, i) => {
            const angle = (i / 6 - 0.5) * Math.PI;
            const x = 50 + radius * Math.cos(angle);
            const y = 50 + radius * Math.sin(angle);
            return `<div class="tick" style="left:${x}%;top:${y}%">${label}</div>`;
        })
        .join("");

// Angle and squared distance of the pointer from the center of the clock
const clockPoint = (event) => {
    const rect = clock.getBoundingClientRect();
    const x = event.clientX - rect.left - CX;
    const y = event.clientY - rect.top - CY;
    return {angle: Math.atan2(y, x), distance2: x * x + y * y};
};

const updateMinute = (event) => {
    const {angle} = clockPoint(event);
    timeMinute = (Math.round((30 * angle) / Math.PI) + 75) % 60;
    updateHand(angle, R_OUT);
    setTimeMinute();
};

const updateHour = (event) => {
    const {angle, distance2} = clockPoint(event);
    const pm = 4 * distance2 < (R_IN + R_OUT) ** 2;
    timeHour = ((Math.round((6 * angle) / Math.PI) + 15) % 12) + 12 * pm;
    updateHand(angle, pm ? R_IN : R_OUT);
    setTimeHour();
};

const selectTimePart = (button) =>
    [timeDayButton, timeHourButton, timeMinuteButton].forEach((part) => part.classList.toggle("selected", part === button));

const toMinute = () => {
    show(clock);
    hide(timeCalendar);
    white.innerHTML = black.innerHTML = createTicks(minuteLabels, 40);
    showMinute();
    timeUpdate = updateMinute;
    timeAdd = addTimeMinute;
    selectTimePart(timeMinuteButton);
};

const toHour = () => {
    show(clock);
    hide(timeCalendar);
    white.innerHTML = black.innerHTML = createTicks(hourLabels(0), 40) + createTicks(hourLabels(12), 28);
    showHour();
    timeUpdate = updateHour;
    timeAdd = addTimeHour;
    selectTimePart(timeHourButton);
};

const addTimeMonth = (delta) => {
    timeMonth = monthStart(timeMonth, delta);
    renderTimeCalendar();
};

const toDay = () => {
    hide(clock);
    show(timeCalendar);
    timeMonth = parseDate(timeDate);
    timeAdd = addTimeMonth;
    selectTimePart(timeDayButton);
    renderTimeCalendar();
};

const renderTimeCalendar = () => {
    const today = dateKey();
    timeWeekdays.replaceChildren(...weekdayNames());
    timeDays.replaceChildren(
        ...monthCells(timeMonth, (date) =>
            el(
                "button",
                {
                    type: "button",
                    className: date === timeDate ? "selected" : date === today ? "today" : date > today ? "future" : "",
                    onclick: () => {
                        timeDate = date;
                        setTimeDay();
                        toHour();
                    },
                },
                el("span", {textContent: Number(date.slice(8))}),
            ),
        ),
    );
};

const openTimePicker = (toPart) => {
    timeDate = draft.date;
    [timeHour, timeMinute] = draft.time.split(":").map(Number);
    setTimeDay();
    setTimeHour();
    setTimeMinute();
    toPart();
    openSheet(timePicker);
};

timeApply.onclick = () => {
    draft.date = timeDate;
    draft.time = `${pad(timeHour)}:${pad(timeMinute)}`;
    renderFeedbackForm();
    closeSheet();
};

const addTimeMinute = (delta) => {
    timeMinute = (timeMinute + 60 + delta) % 60;
    showMinute();
    setTimeMinute();
};

const addTimeHour = (delta) => {
    timeHour = (timeHour + 24 + delta) % 24;
    showHour();
    setTimeHour();
};

timeDayButton.onclick = toDay;
timeHourButton.onclick = toHour;
timeMinuteButton.onclick = toMinute;

clock.addEventListener("pointerdown", (event) => {
    hand.setPointerCapture(event.pointerId);
    timeUpdate(event);
});

clock.addEventListener("pointermove", (event) => {
    if (hand.hasPointerCapture(event.pointerId)) timeUpdate(event);
});

clock.addEventListener("pointerup", (event) => {
    if (!hand.hasPointerCapture(event.pointerId)) return;
    timeUpdate(event);
    hand.releasePointerCapture(event.pointerId);
    if (timeUpdate === updateHour) toMinute();
});

clock.addEventListener("pointercancel", (event) => {
    if (hand.hasPointerCapture(event.pointerId)) hand.releasePointerCapture(event.pointerId);
});

timePrev.onclick = () => timeAdd(-1);
timeNext.onclick = () => timeAdd(1);
timeCancel.onclick = closeSheet;
fbDate.onclick = () => openTimePicker(toDay);
fbTime.onclick = () => openTimePicker(toHour);

// ==========================================================================
// 15. ACTIVITY DETAILS
// ==========================================================================

const block = (title, content, className = "") =>
    el("section", {className: `block ${className}`}, el("h3", {textContent: title}), content);

const listOf = (tag, className, items) => el(tag, {className}, ...items.map((text) => el("li", {textContent: text})));

const areaMarks = (a) =>
    el(
        "span",
        {className: "areas"},
        ...a.areas.map((area) => el("span", {className: "area", style: `--area: ${AREA_COLORS[area]}`, textContent: S.areas[area]})),
    );

// A definition list from [term, text] pairs; false pairs are skipped
const facts = (pairs) =>
    el(
        "dl",
        {className: "facts"},
        ...pairs.filter(Boolean).flatMap(([term, text]) => [el("dt", {textContent: term}), el("dd", {textContent: text})]),
    );

// 9 → "9 мес", 30 → "2,5 года"
const ageText = (months) =>
    months < 24 && months !== 12 && months !== 18 ? `${months} ${S.units.months}` : S.years(Math.round(months / 6) / 2);

// The unit is written once when it is the same: "0–3 мес", "2–5 лет", but "9 мес – 2 года"
const ageRangeText = ({ageMinMonths: min, ageMaxMonths: max}) => {
    const {months} = S.units;
    const years = (n) => Math.round(n / 6) / 2;
    const isYears = (n) => n >= 24 || [0, 12, 18].includes(n);
    if (max < 24) return `${min === max ? "" : `${min}–`}${max} ${months}`;
    if (!isYears(min)) return `${min} ${months} – ${S.years(years(max))}`;
    return (years(min) === years(max) ? "" : `${years(min).toLocaleString(S.locale)}–`) + S.years(years(max));
};

const toolButton = (name, label, onclick) => {
    const button = el("button", {type: "button", className: "icon-button", onclick}, icon(name));
    button.setAttribute("aria-label", label);
    return button;
};

const favoriteButton = (a) => {
    const button = toolButton("favorite", S.favorite, () => {
        updateData((d) => (d.favorites = toggle(d.favorites, a.id)));
        button.replaceWith(favoriteButton(a));
    });
    button.classList.toggle("favorite", isFavorite(a));
    button.setAttribute("aria-pressed", String(isFavorite(a)));
    return button;
};

// The scene from pics/; similar activities share one
const artBanner = (a) =>
    el("div", {className: "art"}, el("img", {src: `pics/${a.art ?? AREA_ART[a.areas[0]]}.webp`, alt: ""}));

const noteRow = (texts) =>
    el("div", {className: "notes"}, ...texts.map((text) => el("span", {className: "help small", textContent: text})));

const activityHeadContent = (a, reasons) => {
    const own = a !== sharedActivity;
    return [
        el(
            "div",
            {className: "activity-picture"},
            artBanner(a),
            own &&
                el(
                    "div",
                    {className: "activity-tools"},
                    favoriteButton(a),
                    a.custom && !a.deleted && toolButton("edit", S.editActivity, () => openForm(a)),
                    toolButton("share", S.share, () => shareActivity(a)),
                ),
        ),
        areaMarks(a),
        el(
            "div",
            {className: "activity-title"},
            el("h1", {textContent: a.title}),
            noteRow([minutesText(a.duration), S.environment[a.environment], ageRangeText(a)]),
        ),
        (a.description || a.goal) && el("p", {className: "lead", textContent: a.description || a.goal}),
        reasons.length > 0 && listOf("ul", "reasons", reasons),
    ].filter(Boolean);
};

// The video opens in YouTube: a player on the page would load its scripts and need the network
const videoLink = (id) =>
    el(
        "a",
        {className: "video accent", href: `https://www.youtube.com/watch?v=${id}`, target: "_blank", rel: "noopener"},
        icon("video", "tool"),
        S.video,
    );

// First what is needed to start playing, the rest is under "More"
const activityContent = (a) => {
    const materials = phrase(a.materials.map((m) => S.materials[m])) || (a.custom ? "" : S.noMaterials);
    return [
        a.video && videoLink(a.video),
        materials && facts([[S.materialsTitle, materials]]),
        a.instructions.length > 0 && block(S.instructions, listOf("ol", "steps", a.instructions)),
        a.safety.length > 0 && block(S.safety, listOf("ul", "bullets", a.safety), "safety"),
        a.variations && block(S.variations, facts(["easier", "harder"].map((key) => [S[key], a.variations[key]]))),
        el(
            "details",
            {},
            el("summary", {}, icon("plus", "plus"), icon("minus", "minus"), S.more),
            facts([
                a.description && a.goal && a.goal !== a.description && [S.goal, a.goal],
                [S.character, S.intensity[a.intensity]],
                [S.difficultyTitle, S.difficulty[a.difficulty]],
                a.skillTags.length > 0 && [S.skillsTitle, phrase(a.skillTags.map((id) => S.skills[id]))],
                a.interestTags.length > 0 && [S.interestsTitle, phrase(a.interestTags.map((id) => S.interests[id]))],
            ]),
        ),
    ].filter(Boolean);
};

/* --- Sharing by link --- */

// The part of the link after # is never sent to the server.
// A catalogue activity is an id there, an own one is its whole text.
const SHARED_FIELDS = ["id", "title", "description", "duration", "ageMinMonths", "ageMaxMonths", "areas", "interestTags", "environment", "instructions", "safety"];

const encodeText = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const decodeText = (code) => new TextDecoder().decode(Uint8Array.from(atob(code), (c) => c.charCodeAt(0)));

const activityLink = (a) => {
    const params = a.custom
        ? {own: encodeText(JSON.stringify(Object.fromEntries(SHARED_FIELDS.map((key) => [key, a[key]]))))}
        : {game: a.id};
    return `${location.origin}${location.pathname}#${new URLSearchParams(params)}`;
};

const shareActivity = async (a) => {
    const url = activityLink(a);
    try {
        if (navigator.share) return await navigator.share({title: a.title, text: a.title, url});
        await navigator.clipboard.writeText(url);
        showMessage(S.linkCopied);
    } catch (error) {
        if (error.name !== "AbortError") showMessage(url); // the link can be copied by hand
    }
};

// The link comes from outside, so only known values of the right type and size are taken
const parseSharedActivity = (code) => {
    const a = JSON.parse(decodeText(code));
    const text = (value, max) => String(value ?? "").trim().slice(0, max);
    const lines = (list, max) => linesOf(text(list.join("\n"), max));
    const known = (list, allowed) => allowed.filter((value) => list.includes(value));
    const ages = [a.ageMinMonths, a.ageMaxMonths].map((age) => clamp(Math.round(Number(age)) || 0, 0, 96)).sort((x, y) => x - y);
    const activity = customActivity({
        id: /^custom-\w{1,40}$/.test(a.id) ? a.id : `custom-${uid()}`,
        title: text(a.title, 80),
        description: text(a.description, 400),
        duration: clamp(Math.round(Number(a.duration)) || 5, 1, 240),
        ageMinMonths: ages[0],
        ageMaxMonths: ages[1],
        areas: known(a.areas, AREAS),
        interestTags: known(a.interestTags, INTERESTS),
        environment: ENVIRONMENT_PREFS.includes(a.environment) ? a.environment : "either",
        instructions: lines(a.instructions, 1200),
        safety: lines(a.safety, 800),
    });
    return activity.title && activity.areas.length ? activity : null;
};

// Opens an activity from the address; returns false when there is none
const openSharedActivity = () => {
    const params = new URLSearchParams(location.hash.slice(1));
    const id = params.get("game");
    const own = params.get("own");
    if (!id && !own) return false;
    history.replaceState(null, "", location.pathname);
    try {
        const activity = own ? parseSharedActivity(own) : findActivity(id);
        const mine = findActivity(activity?.id);
        sharedActivity = isAvailable(mine) ? mine : isAvailable(activity) ? activity : null;
    } catch {
        sharedActivity = null;
    }
    if (!sharedActivity) {
        showMessage(S.linkError);
        return false;
    }
    renderPage("activity");
    return true;
};

const saveOwnActivity = (activity) => {
    updateData((d) => (d.activities = [...d.activities.filter((a) => a.id !== activity.id), activity]));
    refreshCatalogue();
};

sharedPlay.onclick = () => {
    const activity = sharedActivity;
    if (!isAvailable(findActivity(activity.id))) saveOwnActivity(activity);
    sharedActivity = null;
    todayRec = null;
    chooseActivity(activity);
};

window.addEventListener("hashchange", openSharedActivity);

// ==========================================================================
// 16. ACTIVITIES
// ==========================================================================

const renderAgeFilter = () => {
    const maxAge = Math.max(...catalogue.map((a) => a.ageMaxMonths));
    const child = activeChild();
    ageFilter = clamp(ageFilter ?? (child ? childMonths(child) : 0), 0, maxAge);
    filterAge.max = maxAge;
    setRange(filterAge, ageFilter);
    filterAgeValue.textContent = ageLabel(ageFilter);
};

const renderDurationFilter = () => {
    setRange(filterDuration, DURATION_LIMITS.indexOf(durationFilter));
    filterDurationValue.textContent = durationFilter ? S.durationLimits[durationFilter] : S.anyDuration;
};

const renderActivities = () => {
    renderAgeFilter();
    renderDurationFilter();

    renderChoices(
        filterInterest,
        ["favorite", "custom", ...relevantFor(ageFilter, "interestTags", INTERESTS, interestFilters)],
        {favorite: S.favorites, custom: S.ownActivities, ...S.interests},
        (tag) => interestFilters.includes(tag),
        (tag) => {
            interestFilters = toggle(interestFilters, tag);
            renderActivities();
        },
        "filter-option",
    );

    renderChoices(
        filterAreaChips,
        ["", ...AREAS],
        {"": S.allAreas, ...S.areas},
        (area) => area === activityArea,
        (area) => {
            activityArea = area;
            renderActivities();
        },
    );

    const query = searchInput.value;
    const child = activeChild();
    const rank = new Map(child ? rankActivities(child, dateKey()).map(({activity}, i) => [activity.id, i]) : []);
    const list = catalogue.filter(
        (a) =>
            isAvailable(a) &&
            matchesQuery(a.title, query) &&
            (!activityArea || a.areas.includes(activityArea)) &&
            a.ageMinMonths <= ageFilter &&
            a.ageMaxMonths >= ageFilter &&
            (!durationFilter || a.duration <= durationFilter) &&
            (!interestFilters.length ||
                interestFilters.some((tag) =>
                    tag === "favorite" ? isFavorite(a) : tag === "custom" ? a.custom : a.interestTags.includes(tag),
                )),
    );
    // the most suitable for the child first
    list.sort((a, b) => (rank.get(a.id) ?? catalogue.length) - (rank.get(b.id) ?? catalogue.length));
    activityList.replaceChildren(...list.map((a) => el("li", {}, activityButton(a, "", areaMarks(a)))));
    show(activityEmpty, !list.length && !catalogueError);
    catalogueStatus.textContent = catalogueError ? S.catalogueError : S.entriesCount(list.length);
};

searchInput.addEventListener(
    "input",
    debounce(() => {
        show(searchClear, !!searchInput.value);
        renderActivities();
    }, 150),
);

searchClear.onclick = () => {
    searchInput.value = "";
    hide(searchClear);
    renderActivities();
    searchInput.focus();
};

searchBack.onclick = () => renderPage("activity");

filterAge.addEventListener("input", () => {
    ageFilter = Number(filterAge.value);
    renderActivities();
});

filterDuration.addEventListener("input", () => {
    durationFilter = DURATION_LIMITS[filterDuration.value];
    renderActivities();
});

// ==========================================================================
// 17. CREATE ACTIVITY
// ==========================================================================

const renderCreateAge = () =>
    [
        [createAgeMin, createAgeMinValue],
        [createAgeMax, createAgeMaxValue],
    ].forEach(([input, output]) => {
        output.textContent = ageLabel(Number(input.value));
        setRange(input, input.value);
    });

const renderCreate = () => {
    show(createDelete, !!createForm.id);
    renderCreateAge();
    const multiple = (container, options, labels, key) =>
        renderChoices(container, options, labels, (v) => createForm[key].includes(v), (v) => {
            createForm[key] = toggle(createForm[key], v);
            renderCreate();
        });
    multiple(createAreasEl, AREAS, S.areas, "areas");
    multiple(createInterests, INTERESTS, S.interests, "interestTags");
    renderChoices(createEnvironment, ENVIRONMENT_PREFS, S.environment, (v) => v === createForm.environment, (v) => {
        createForm.environment = v;
        renderCreate();
    });
};

// Fills the form from an own activity or with defaults for a new one
const openForm = (activity) => {
    createForm = {id: activity.id, areas: activity.areas, interestTags: activity.interestTags, environment: activity.environment};
    createTitle.value = activity.title;
    createDescription.value = activity.description;
    createDuration.value = activity.duration;
    createAgeMin.value = activity.ageMinMonths;
    createAgeMax.value = activity.ageMaxMonths;
    createInstructions.value = activity.instructions.join("\n");
    createSafety.value = activity.safety.join("\n");
    renderPage("create");
};

const openCreateForm = () => {
    openForm({
        title: activityName.value.trim(),
        description: "",
        duration: 10,
        ageMinMonths: childMonths(activeChild()),
        ageMaxMonths: createAgeMax.max,
        areas: [],
        interestTags: [],
        environment: "either",
        instructions: [],
        safety: [],
    });
    createTitle.focus();
};

const linesOf = (value) =>
    value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

// The lower age cannot exceed the upper one
const onCreateAge = (event) => {
    if (+createAgeMin.value > +createAgeMax.value) {
        if (event.target === createAgeMin) createAgeMax.value = createAgeMin.value;
        else createAgeMin.value = createAgeMax.value;
    }
    renderCreateAge();
};
createAgeMin.addEventListener("input", onCreateAge);
createAgeMax.addEventListener("input", onCreateAge);

const customActivity = (fields) => ({
    skillTags: [],
    difficulty: "medium",
    materials: [],
    effort: 1,
    custom: true,
    goal: "",
    ...fields,
    intensity: fields.areas.includes("gross_motor") ? "active" : "calm",
});

createSave.onclick = () => {
    const title = createTitle.value.trim();
    if (!title || !createForm.areas.length) return showMessage(S.createError);
    const activity = customActivity({
        ...findActivity(createForm.id),
        ...createForm,
        id: createForm.id ?? `custom-${uid()}`,
        title,
        description: createDescription.value.trim(),
        ageMinMonths: Number(createAgeMin.value),
        ageMaxMonths: Number(createAgeMax.value),
        duration: clamp(Math.round(Number(createDuration.value)) || 5, 1, 240),
        instructions: linesOf(createInstructions.value),
        safety: linesOf(createSafety.value),
    });
    saveOwnActivity(activity);
    if (createForm.id) renderPage("activity");
    else chooseActivity(activity);
};

createDelete.onclick = () =>
    confirmDelete(S.deleteActivityQuestion, () => {
        updateData(() => (findActivity(createForm.id).deleted = true));
        renderPage("activity");
    });

createCancel.onclick = () => renderPage("activity");

// ==========================================================================
// 18. CHILD
// ==========================================================================

const skillRow = (child, id, onChange) => {
    const button = el("button", {type: "button"});
    const renderLevel = () => {
        const level = skillLevel(child, id);
        button.className = `tap chip${level === "unknown" ? "" : " selected"}`;
        button.textContent = S.levels[level];
        button.setAttribute("aria-label", `${S.skills[id]}: ${S.levels[level]}`);
    };
    button.onclick = () => {
        const next = (SKILL_LEVELS.indexOf(skillLevel(child, id)) + 1) % SKILL_LEVELS.length;
        setSkillLevel(child, id, SKILL_LEVELS[next]);
        renderLevel();
        onChange();
    };
    renderLevel();
    return el("div", {className: "skill"}, el("span", {textContent: S.skills[id]}), button);
};

const renderSkills = (child) => {
    const observed = (skills) => skills.filter((id) => skillLevel(child, id) !== "unknown");
    skillsList.replaceChildren(
        ...AREAS.flatMap((area) => {
            const skills = relevantFor(childMonths(child), "skillTags", SKILLS[area], observed(SKILLS[area]));
            if (!skills.length) return [];
            const count = el("span", {className: "help small"});
            const updateCount = () => (count.textContent = S.observed(observed(skills).length));
            updateCount();
            return el(
                "details",
                {},
                el(
                    "summary",
                    {},
                    icon("plus", "plus"),
                    icon("minus", "minus"),
                    el("span", {textContent: S.areas[area]}),
                    count,
                ),
                ...skills.map((id) => skillRow(child, id, updateCount)),
            );
        }),
    );
};

// Manual mark, or a noticeable score inferred from feedback
const interestState = (mark, score) =>
    mark || (score >= INFERRED_HINT ? "inferredLike" : score <= -INFERRED_HINT ? "inferredDislike" : null);

const renderInterests = (child) => {
    const learned = learnedPreferences(child).interest;
    const marked = Object.keys(child.interests).filter((tag) => child.interests[tag]);
    replaceButtons(
        interestsList,
        relevantFor(childMonths(child), "interestTags", INTERESTS, marked).map((tag) => {
            const state = interestState(child.interests[tag], learned[tag]);
            const button = el("button", {
                type: "button",
                className: `tap chip ${state === "like" ? "selected" : state === "dislike" ? "excluded" : ""}`,
                textContent: S.interests[tag] + ({inferredLike: " ↑", inferredDislike: " ↓"}[state] ?? ""),
                onclick: () => {
                    toggleInterest(child, tag);
                    renderInterests(child);
                },
            });
            button.setAttribute(
                "aria-label",
                state ? `${S.interests[tag]}: ${S.interestStates[state]}` : S.interests[tag],
            );
            return button;
        }),
    );
};

const renderConditions = (child) => {
    const {conditions} = child;
    const choose = (key) => (value) => {
        setCondition(child, key, value);
        renderConditions(child);
    };
    renderChoices(conditionDuration, DURATION_LIMITS, S.durationLimits, (v) => v === conditions.duration, choose("duration"));
    renderChoices(conditionEnvironment, ENVIRONMENT_PREFS, S.environmentPrefs, (v) => v === conditions.environment, choose("environment"));
    renderChoices(conditionIntensity, INTENSITY_PREFS, S.intensityPrefs, (v) => v === conditions.intensity, choose("intensity"));
    renderChoices(conditionEffort, EFFORT_PREFS, S.effortPrefs, (v) => v === conditions.effort, choose("effort"));
    renderChoices(conditionMess, MESS_PREFS, S.messPrefs, (v) => v === conditions.mess, choose("mess"));
    const materials = relevantFor(childMonths(child), "materials", MATERIALS, conditions.materials);
    renderChoices(conditionMaterials, materials, S.materials, (v) => conditions.materials.includes(v), (v) =>
        choose("materials")(toggle(conditions.materials, v)),
    );
};

const renderChild = () => {
    const child = activeChild();
    const showForm = !!child || childFormNew;
    childPageTitle.textContent = childFormNew ? S.newChild : child ? S.profileTitle : S.child;
    show(childNone, !showForm);
    show(childProfile, showForm);
    if (!showForm) return;

    const formChild = childFormNew ? null : child;
    childNameInput.value = formChild?.name ?? "";
    birthdate.set(formChild?.birthDate);
    duedate.set(formChild?.dueDate);
    show(childDueNote, !!formChild && isCorrected(formChild));
    formGender = formChild ? normalizeChildGender(formChild.gender) : "boy";
    setSegment(childGender, formGender, "gender");
    childWeightInput.value = formChild?.weight ?? "";
    show(childCancel, childFormNew);

    show(childDetails, !childFormNew);
    if (!child || childFormNew) return;
    renderSkills(child);
    renderInterests(child);
    renderConditions(child);
};

childDelete.onclick = () => {
    const child = activeChild();
    confirmDelete(S.deleteChildQuestion(child.name), () => {
        deleteChild(child.id);
        render();
    });
};

/* --- Child form --- */

const YY = new Date().getFullYear() % 100;

// Masked DD.MM.YYYY input shared by the birth and due date fields
const createDateInput = (input, allowFuture = false) => {
    const value = {digits: "", cursor: 0};

    const text = () => {
        if (!value.digits) return "";
        const d = value.digits.slice(0, 2) + (value.digits.length >= 2 ? "." : "");
        const m = value.digits.slice(2, 4) + (value.digits.length >= 4 ? "." : "");
        const y = value.digits.slice(4);
        return d + m + y;
    };

    const normalize = () => {
        if (value.cursor < value.digits.length)
            value.digits = value.digits.slice(0, value.cursor);

        if (+value.digits[0] > 3) value.digits = "0" + value.digits;

        if (value.digits.length >= 2) {
            const d = +value.digits.slice(0, 2);
            if (d > 31) value.digits = "0" + value.digits;
            else if (d === 0) value.digits = "01" + value.digits.slice(2);
        }

        if (value.digits.length >= 3 && +value.digits[2] > 1)
            value.digits = value.digits.slice(0, 2) + "0" + value.digits.slice(2);

        if (value.digits.length >= 4) {
            const d = value.digits.slice(0, 2);
            const m = +value.digits.slice(2, 4);
            if (m > 12) value.digits = d + "0" + value.digits.slice(2);
            else if (m === 0) value.digits = d + "01" + value.digits.slice(4);
        }

        if (value.digits.length >= 6) {
            const y = value.digits.slice(4, 6);
            if (y !== "19" && y !== "20") {
                value.digits = value.digits.slice(0, 4) + (+y <= YY ? "20" : "19") + y;
            }
        }

        value.digits = value.digits.slice(0, 8);
        value.cursor = value.digits.length;
    };

    const setValue = () => {
        input.value = text();
        let p = value.cursor;
        if (value.cursor >= 2) p++;
        if (value.cursor >= 4) p++;
        p = Math.min(p, input.value.length);
        input.setSelectionRange(p, p);
    };

    const position = (p) => input.value.slice(0, p).replace(/\D/g, "").length;

    const set = (date) => {
        value.digits = date ? date.slice(8, 10) + date.slice(5, 7) + date.slice(0, 4) : "";
        value.cursor = value.digits.length;
        setValue();
    };

    const get = () => {
        if (value.digits.length !== 8) return null;

        const d = +value.digits.slice(0, 2);
        const m = +value.digits.slice(2, 4);
        const y = +value.digits.slice(4, 8);
        const date = new Date(y, m - 1, d);

        if (
            date.getFullYear() !== y ||
            date.getMonth() !== m - 1 ||
            date.getDate() !== d ||
            (!allowFuture && date > new Date())
        )
            return null;

        return dateKey(date);
    };

    input.addEventListener("beforeinput", (e) => {
        if (e.inputType === "insertText" && e.data === ".") {
            e.preventDefault();
            if (value.cursor === 1) {
                value.digits = "0" + value.digits;
                value.cursor = 2;
                setValue();
            } else if (value.cursor === 3) {
                value.digits =
                    value.digits.slice(0, 2) + "0" + value.digits.slice(2);
                value.cursor = 4;
                setValue();
            }
            return;
        }

        if (e.inputType === "insertText" || e.inputType === "insertFromPaste") {
            e.preventDefault();
            const p = (e.data || "").replace(/\D/g, "");
            if (!p || value.cursor >= 8) return;

            value.digits =
                value.digits.slice(0, value.cursor) +
                p +
                value.digits.slice(value.cursor);
            value.cursor += p.length;
            normalize();
            setValue();
            return;
        }

        if (e.inputType === "deleteContentBackward") {
            e.preventDefault();
            if (!value.cursor) return;

            if (value.cursor === 8 && value.digits.length === 8) {
                const y = value.digits.slice(4);
                if (y.slice(0, 2) !== "19" && y.slice(0, 2) !== "20") {
                    value.digits = value.digits.slice(0, 4) + y.slice(2);
                    value.cursor = 6;
                    setValue();
                    return;
                }
            }

            value.digits =
                value.digits.slice(0, value.cursor - 1) +
                value.digits.slice(value.cursor);
            value.cursor--;
            normalize();
            setValue();
        }
    });

    input.addEventListener("click", () => {
        value.cursor = position(input.selectionStart);
    });

    input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
            e.preventDefault();
            value.cursor = Math.max(0, value.cursor - 1);
            setValue();
        }
        if (e.key === "ArrowRight") {
            e.preventDefault();
            value.cursor = Math.min(8, value.cursor + 1);
            setValue();
        }
    });

    input.addEventListener("paste", (e) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text").trim();
        const parts = text.split(/[.\-/\s]+/);

        if (parts.length >= 3) {
            let [d, m, y] = parts;
            d = d.replace(/\D/g, "");
            m = m.replace(/\D/g, "");
            y = y.replace(/\D/g, "");

            if (d.length === 1) d = "0" + d;
            if (m.length === 1) m = "0" + m;

            if (y.length === 1) y = "200" + y;
            else if (y.length === 2) y = (+y <= YY ? "20" : "19") + y;
            else y = y.slice(0, 4);

            value.digits = (d + m + y).slice(0, 8);
        } else {
            value.digits = text.replace(/\D/g, "").slice(0, 8);
            normalize();
        }

        value.cursor = value.digits.length;
        setValue();
    });

    return {set, get};
};

const birthdate = createDateInput(childBirthInput);
const duedate = createDateInput(childDueInput, true);

const saveChild = () => {
    const fields = {
        name: childNameInput.value.trim(),
        birthDate: birthdate.get(),
        dueDate: duedate.get(),
        gender: formGender,
        weight: Number(childWeightInput.value) || null,
    };
    if (!fields.name || !fields.birthDate || (childDueInput.value && !fields.dueDate)) return;
    if (childFormNew) {
        createChild(fields);
        childFormNew = false;
        render();
    } else {
        editChild(activeChild(), fields);
        childNameInput.value = fields.name;
        show(childDueNote, isCorrected(activeChild()));
        renderHeader();
    }
};

[childNameInput, childBirthInput, childDueInput, childWeightInput].forEach((input) =>
    input.addEventListener("blur", (event) => {
        if (event.relatedTarget !== childCancel) saveChild();
    }),
);
childCancel.onclick = () => {
    childFormNew = false;
    render();
};
childWeightInput.addEventListener("input", () => {
    childWeightInput.value = childWeightInput.value.replace(/\D/g, "");
});
onSegment(childGender, "gender", (value) => {
    formGender = value;
    saveChild();
});
document.querySelectorAll(".add-child").forEach((button) => {
    button.onclick = () => {
        childFormNew = true;
        renderPage("child");
    };
});

// ==========================================================================
// 19. STATISTICS
// ==========================================================================

const HOURS_IN_BUCKET = 6; // a day is shown in four parts
const CHART_HEIGHT = 200;
const BAR_HEIGHT = 140;
const CHART_PAD = {left: 40, right: 10, top: 12, bottom: 24};

let period = "week";
let rangeDate = dateKey();
let liked = "activities";

/* --- Period and buckets --- */

const mondayOf = (key) => shiftDate(key, -weekdayOf(key));

// The first day and the day after the last one; a month is shown in whole weeks
const getRange = () => {
    if (period === "day") return [rangeDate, shiftDate(rangeDate, 1)];
    if (period === "week") return [mondayOf(rangeDate), shiftDate(mondayOf(rangeDate), 7)];
    const month = parseDate(rangeDate);
    const lastDay = shiftDate(dateKey(monthStart(month, 1)), -1);
    return [mondayOf(dateKey(monthStart(month))), shiftDate(mondayOf(lastDay), 7)];
};

// Points of the time axis; hours are set for the parts of a day only
const getBuckets = (start, end) => {
    if (period === "day") {
        return Array.from({length: 24 / HOURS_IN_BUCKET}, (_, i) => {
            const hour = i * HOURS_IN_BUCKET;
            return {
                label: String(hour),
                title: `${pad(hour)}:00–${pad(hour + HOURS_IN_BUCKET)}:00`,
                start,
                end,
                hours: [hour, hour + HOURS_IN_BUCKET],
            };
        });
    }
    const step = period === "week" ? 1 : 7;
    return Array.from({length: daysBetween(start, end) / step}, (_, i) => {
        const from = shiftDate(start, i * step);
        return {
            label: period === "week" ? S.weekdaysShort[i] : String(Number(from.slice(8))),
            title:
                period === "week"
                    ? `${S.weekdaysShort[i]}, ${shortDate(from)}`
                    : `${shortDate(from)} — ${shortDate(shiftDate(from, 6))}`,
            start: from,
            end: shiftDate(from, step),
        };
    });
};

const hourOf = (entry) => Number(entry.time.slice(0, 2));

const inBucket = (entry, {start, end, hours}) =>
    entry.date >= start && entry.date < end && (!hours || (hourOf(entry) >= hours[0] && hourOf(entry) < hours[1]));

const isFuture = ({start, hours}) =>
    start > dateKey() || (start === dateKey() && !!hours && hours[0] > new Date().getHours());

const renderRange = (start, end) => {
    if (period === "month") {
        rangeLabel.textContent = `${capitalize(formatDate(rangeDate, {month: "long"}))} ${rangeDate.slice(0, 4)}`;
        return;
    }
    const parts = period === "day" ? [shortDate(start)] : [shortDate(start), "—", shortDate(shiftDate(end, -1))];
    rangeLabel.replaceChildren(...parts.map((text) => el("span", {textContent: text})));
};

const shiftRange = (direction) => {
    if (period === "month") rangeDate = dateKey(monthStart(parseDate(rangeDate), direction));
    else rangeDate = shiftDate(rangeDate, direction * (period === "week" ? 7 : 1));
};

/* --- Chart parts (SVG) --- */

// SVG strings hold only numbers and texts from S; what the user typed goes through el()

// Tooltips by chart id, one per hit area: {title, rows: [{label, value, color}]}
const chartTips = new Map();

const cardOf = (id) => $(id).closest(".card");

// A chart without data is not shown; renderStats shows all charts again first
const hideChart = (id) => hide(cardOf(id));

// Summary next to a chart title, its parts are set apart by a gap
const setChartValue = (id, ...parts) =>
    cardOf(id)
        .querySelector(".value")
        .replaceChildren(...parts.map((text) => el("span", {textContent: text})));

const formatNumber = (value) => value.toLocaleString(S.locale, {maximumFractionDigits: 1});

// Round values of the axis from 0 to above max
const axisTicks = (max) => {
    const rough = max / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = Math.max(1, [1, 2, 2.5, 5, 10].find((k) => k * power >= rough) * power);
    return Array.from({length: Math.ceil(max / step) + 1}, (_, i) => i * step);
};

const chartWidth = (id) => Math.max(260, $(id).clientWidth);

const svgText = (width, height, body) =>
    `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">${body}</svg>`;

// Plot area and scales: a slot per bucket, x is the middle of the slot
const chartFrame = (id, height, buckets, max) => {
    const width = chartWidth(id);
    const ticks = axisTicks(max * 1.08 || 1);
    const left = CHART_PAD.left;
    const right = width - CHART_PAD.right;
    const top = CHART_PAD.top;
    const bottom = height - CHART_PAD.bottom;
    const slot = (right - left) / buckets.length;
    return {
        id, buckets, width, height, ticks, left, right, top, bottom, slot,
        barWidth: Math.min(24, slot * 0.6),
        x: (i) => left + slot * (i + 0.5),
        y: (value) => bottom - (value / ticks.at(-1)) * (bottom - top),
    };
};

// Grid with value ticks, the marks, bucket labels and a hit area per bucket for the tooltip
const drawChart = ({id, buckets, width, height, ticks, left, right, top, bottom, slot, x, y}, marks) => {
    const grid = ticks.map(
        (value) => `
        <line class="grid" x1="${left}" x2="${right}" y1="${y(value)}" y2="${y(value)}"></line>
        <text x="${left - 6}" y="${y(value) + 4}" text-anchor="end">${formatNumber(value)}</text>`,
    );
    const labels = buckets.map(
        ({label}, i) => `<text x="${x(i)}" y="${bottom + 16}" text-anchor="middle">${label}</text>`,
    );
    const hits = buckets.map(
        (_, i) =>
            `<rect class="hit" data-tip="${id}:${i}" x="${x(i) - slot / 2}" y="${top}" width="${slot}" height="${bottom - top}"></rect>`,
    );
    $(id).innerHTML = svgText(width, height, [...grid, marks, ...labels, ...hits].join(""));
};

const addLegend = (id, items, kind) =>
    $(id).append(
        el(
            "div",
            {className: "legend"},
            ...items.map(({label, color}) =>
                el(
                    "span",
                    {className: "legend-item"},
                    el("i", {className: `key ${kind}`, style: `background: ${color}`}),
                    label,
                ),
            ),
        ),
    );

// Tooltip per bucket with the values of the series
const setTips = (id, buckets, series, format) =>
    chartTips.set(
        id,
        buckets.map(({title}, i) => ({
            title,
            rows: series
                .filter(({values}) => values[i] != null)
                .map(({label, values, color}) => ({label, value: format(values[i]), color})),
        })),
    );

// A bar with rounded top corners
const barPath = (x, y, width, height) => {
    const r = Math.min(4, height, width / 2);
    return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
};

// Smooth curve through the points that never overshoots them (monotone cubic)
const smoothPath = (points) => {
    const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
    const tangents = points.map((_, i) => {
        const a = slopes[i ? i - 1 : 0];
        const b = i < slopes.length ? slopes[i] : a;
        return a * b <= 0 ? 0 : Math.sign(a) * Math.min(2 * Math.abs(a), 2 * Math.abs(b), Math.abs(a + b) / 2);
    });
    return points
        .map(([x, y], i) => {
            if (!i) return `M${x},${y}`;
            const [px, py] = points[i - 1];
            const h = (x - px) / 3;
            return `C${px + h},${py + tangents[i - 1] * h} ${x - h},${y - tangents[i] * h} ${x},${y}`;
        })
        .join("");
};

/* --- Charts --- */

// A series is {values, color, label}. Its values are known for neighbouring buckets only, so the line
// has no breaks. The first series has a gradient under it, the next ones are thin.
// The average is a dashed level, named in the tooltip only.
const renderLine = (id, buckets, series, format, average = null) => {
    const max = Math.max(...series.flatMap(({values}) => values));
    const frame = chartFrame(id, CHART_HEIGHT, buckets, max);
    const {x, y, bottom} = frame;
    const lines = series.map(({values, color}, j) => {
        const points = values.flatMap((value, i) => (value == null ? [] : [[x(i), y(value)]]));
        const main = j === 0;
        // A lone value has no line, so it is a dot
        if (points.length === 1) {
            return main ? `<circle cx="${points[0][0]}" cy="${points[0][1]}" r="4" style="fill:${color}"></circle>` : "";
        }
        const curve = smoothPath(points);
        const area = `
            <linearGradient id="${id}-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style="stop-color:${color};stop-opacity:0.25"></stop>
                <stop offset="1" style="stop-color:${color};stop-opacity:0"></stop>
            </linearGradient>
            <path d="${curve}L${points.at(-1)[0]},${bottom}L${points[0][0]},${bottom}Z" style="fill:url(#${id}-fill)"></path>`;
        return `${main ? area : ""}<path class="series ${main ? "" : "thin"}" d="${curve}" style="stroke:${color}"></path>`;
    });
    const level = average === null ? "" : `<line class="normal" x1="${frame.left}" x2="${frame.right}" y1="${y(average)}" y2="${y(average)}"></line>`;
    drawChart(frame, level + lines.join(""));
    const averages = {values: buckets.map(() => average), color: "var(--line)", label: S.average};
    setTips(id, buckets, [...series, averages], format);
    // A single series is named by the chart title
    if (series.length > 1) addLegend(id, series, "line");
};

// Bars stacked from the series; only the top part of a bar is rounded
const renderBars = (id, buckets, series, height) => {
    const totals = buckets.map((_, i) => sum(series.map(({values}) => values[i])));
    const frame = chartFrame(id, height, buckets, Math.max(...totals));
    const {x, y, barWidth} = frame;
    const bars = buckets.map((_, i) => {
        const left = x(i) - barWidth / 2;
        let total = 0;
        return series
            .filter(({values}) => values[i])
            .map(({values, color}) => {
                const bottom = y(total);
                total += values[i];
                const top = y(total);
                const path =
                    total === totals[i]
                        ? barPath(left, top, barWidth, bottom - top)
                        : `M${left},${top}h${barWidth}V${bottom}h${-barWidth}Z`;
                return `<path d="${path}" style="fill:${color}"></path>`;
            })
            .join("");
    });
    drawChart(frame, bars.join(""));
    setTips(id, buckets, series, formatNumber);
    if (series.length > 1) addLegend(id, series, "rect");
};

// Horizontal bars: a label above, the bar and its value; rows are {label, note, value, text, color}
const renderList = (id, rows) => {
    const max = Math.max(...rows.map(({value}) => value));
    $(id).replaceChildren(
        ...rows.map(({label, note, value, text, color = "var(--accent)"}) =>
            el(
                "div",
                {className: "h-row"},
                el("div", {className: "h-label"}, label, note && el("span", {textContent: note})),
                el(
                    "div",
                    {className: "h-value"},
                    el("div", {className: "h-bar", style: `width: ${(value / max) * 100}%; background: ${color}`}),
                    el("span", {textContent: text}),
                ),
            ),
        ),
    );
};

// Minutes by weekday and hour: square cells with a 2px gutter
const renderHeatmap = (id, matrix) => {
    const max = Math.max(...matrix.flat());
    const width = chartWidth(id);
    const left = 16;
    const cell = (width - left) / 24;
    const size = cell - 2;
    const height = 7 * cell + 20;
    const cells = matrix.flatMap((hours, day) =>
        hours.map(
            (value, hour) =>
                // Even a short game stands out from the barely visible empty cells
                `<rect class="cell" x="${left + hour * cell}" y="${day * cell}" width="${size}" height="${size}" rx="4"
                    ${value ? `style="fill:var(--accent);fill-opacity:${Math.max(0.2, value / max)}"` : ""} data-tip="${id}:${day * 24 + hour}"></rect>`,
        ),
    );
    const days = S.weekdaysShort.map(
        (day, i) => `<text x="${left - 6}" y="${i * cell + size / 2 + 4}" text-anchor="end">${day[0]}</text>`,
    );
    const hours = [0, 3, 6, 9, 12, 15, 18, 21].map(
        (hour) => `<text x="${left + hour * cell}" y="${height - 4}">${hour}</text>`,
    );
    $(id).innerHTML = svgText(width, height, [...cells, ...days, ...hours].join(""));
    chartTips.set(
        id,
        matrix.flatMap((row, day) =>
            row.map((value, hour) => ({
                title: `${S.weekdaysShort[day]} ${pad(hour)}:00`,
                rows: [{label: S.timeTitle, value: minutesText(value), color: "var(--accent)"}],
            })),
        ),
    );
};

/* --- Tooltip --- */

const hideTip = () => {
    chartTip.hidden = true;
    document.querySelectorAll(".hovered").forEach((node) => node.classList.remove("hovered"));
};

const showTip = (target, x, y) => {
    const [id, i] = target.dataset.tip.split(":");
    const {title, rows} = chartTips.get(id)[i];
    hideTip();
    chartTip.replaceChildren(
        el("div", {className: "tip-title", textContent: title}),
        ...rows.map(({label, value, color}) =>
            el(
                "div",
                {className: "tip-row"},
                el("i", {style: `background: ${color}`}),
                el("b", {textContent: value}),
                el("span", {textContent: label}),
            ),
        ),
    );
    chartTip.hidden = false;
    const {width, height} = chartTip.getBoundingClientRect();
    chartTip.style.left = `${Math.min(window.innerWidth - width - 8, Math.max(8, x - width / 2))}px`;
    chartTip.style.top = `${Math.max(8, y - height - 16)}px`;
    target.classList.add("hovered");
};

pages.stats.addEventListener("pointerover", (event) => {
    const target = event.target.closest("[data-tip]");
    if (target) showTip(target, event.clientX, event.clientY);
});
pages.stats.addEventListener("pointerout", (event) => {
    if (event.target.closest("[data-tip]") && event.pointerType === "mouse") hideTip();
});
document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("[data-tip]")) hideTip();
});
window.addEventListener("scroll", hideTip, {passive: true});

/* --- Page --- */

// Minutes of each day that has come, from the first record on: a day without games counts as 0
const dailyMinutes = (performed, start, end) => {
    const first = performed[0]?.date;
    const minutes = [];
    for (let day = start; day < end && day <= dateKey(); day = shiftDate(day, 1)) {
        if (first && day >= first) minutes.push(totalMinutes(performed.filter((entry) => entry.date === day)));
    }
    return minutes;
};

const averageMinutes = (performed, start, end) => {
    const minutes = dailyMinutes(performed, start, end);
    return minutes.length ? average(minutes) : null;
};

const renderTimeChart = (performed, buckets, start, end) => {
    const id = "time-chart";
    const color = "var(--accent)";
    if (period === "day") {
        // The running total of the day; a game may be recorded for a later hour than now
        const minutes = buckets.map((bucket) => totalMinutes(performed.filter((entry) => inBucket(entry, bucket))));
        const values = minutes.map((_, i) =>
            isFuture(buckets[i]) && !sum(minutes.slice(i)) ? null : sum(minutes.slice(0, i + 1)),
        );
        renderLine(id, buckets, [{values, color, label: S.timeTitle}], minutesText);
        setChartValue(id, minutesText(sum(minutes)));
        return;
    }
    const format = (value) => (period === "week" ? minutesText(value) : `${Math.round(value)} ${S.perDay}`);
    const series = [{values: buckets.map((b) => averageMinutes(performed, b.start, b.end)), color, label: S.timeTitle}];
    if (period === "week") {
        series.push({
            values: buckets.map((b) => (isFuture(b) ? null : averageMinutes(performed, shiftDate(b.start, -6), b.end))),
            color: "var(--green)",
            label: S.smoothed,
        });
    }
    const mean = averageMinutes(performed, start, end);
    renderLine(id, buckets, series, format, mean);
    setChartValue(id, `${Math.round(mean)} ${S.perDay}`);
};

const renderAreas = (performed) => {
    const areas = Object.entries(areaWeights(performed))
        .filter(([, minutes]) => minutes)
        .sort((a, b) => b[1] - a[1]);
    if (!areas.length) return hideChart("areas-chart");
    const total = sum(areas.map(([, minutes]) => minutes));
    renderList(
        "areas-chart",
        areas.map(([area, minutes]) => ({
            label: S.areas[area],
            note: minutesText(minutes),
            value: minutes,
            text: `${Math.round((minutes / total) * 100)}%`,
            color: AREA_COLORS[area],
        })),
    );
};

const renderFeedbackChart = (entries, buckets) => {
    const series = FEEDBACK_STATUSES.map((status) => ({
        values: buckets.map((b) => entries.filter((e) => e.feedback.status === status && inBucket(e, b)).length),
        color: STATUS_COLORS[status],
        label: S.feedbackStatuses[status],
    })).reverse();
    renderBars("feedback-chart", buckets, series, CHART_HEIGHT);
    const completed = entries.filter((entry) => entry.feedback.status === "completed").length;
    setChartValue(
        "feedback-chart",
        `${S.feedbackStatuses.completed} ${Math.round((completed / entries.length) * 100)} %`,
    );
};

const renderLiked = (entries) => {
    const positive = entries.filter(
        ({feedback: {status, interest, difficulty}}) =>
            INTEREST_SCORE[interest] > 0 ||
            (!(INTEREST_SCORE[interest] < 0) && (status === "completed" || difficulty === "appropriate")),
    );
    // The card stays for a mode without rows: it holds the switch
    if (!positive.length) return hideChart("liked-chart");
    renderChoices(
        likedMode,
        ["activities", "skills"],
        {activities: S.positiveActivities, skills: S.positiveSkills},
        (mode) => mode === liked,
        (mode) => {
            liked = mode;
            renderLiked(entries);
        },
    );
    const names = positive.flatMap(({activity}) =>
        liked === "activities"
            ? [activity?.title ?? S.unknownActivity]
            : (activity?.skillTags ?? []).map((skill) => S.skills[skill] ?? skill),
    );
    const counts = new Map();
    names.forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
    renderList(
        "liked-chart",
        [...counts]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 7)
            .map(([label, value]) => ({label, value, text: String(value)})),
    );
};

// The rhythm of the week needs a month
const renderHours = (performed) => {
    const timed = performed.filter((entry) => entry.time);
    if (period !== "month" || !timed.length) return hideChart("hours-chart");
    const matrix = Array.from({length: 7}, () => Array(24).fill(0));
    timed.forEach((entry) => (matrix[weekdayOf(entry.date)][hourOf(entry)] += entry.duration));
    renderHeatmap("hours-chart", matrix);
};

const renderStats = () => {
    hideTip();
    const child = activeChild();
    const all = child ? diaryEntries(child.id) : [];
    show(statsContent, all.length > 0);
    show(statsEmpty, !all.length);
    statsEmpty.textContent = S.statsEmpty;
    if (!all.length) return;

    const [start, end] = getRange();
    const buckets = getBuckets(start, end);
    const entries = all.filter((entry) => inBucket(entry, {start, end}));
    const performed = entries.filter((entry) => entry.performed);
    setSegment(statsPeriod, period, "period");
    renderRange(start, end);
    pages.stats.querySelectorAll(".card").forEach((card) => show(card, entries.length > 0));
    if (!entries.length) {
        statsEmpty.textContent = S.noStatsInPeriod;
        show(statsEmpty);
        return;
    }

    if (performed.length) {
        renderTimeChart(all.filter((entry) => entry.performed), buckets, start, end);
        const counts = buckets.map((bucket) => performed.filter((entry) => inBucket(entry, bucket)).length);
        const series = [{values: counts, color: "var(--accent)", label: S.frequencyTitle}];
        renderBars("frequency-chart", buckets, series, BAR_HEIGHT);
        const days = new Set(performed.map((entry) => entry.date)).size;
        setChartValue(
            "frequency-chart",
            S.entriesCount(performed.length),
            ...(period === "day" ? [] : [S.activeDays(days)]),
        );
    } else ["time-chart", "frequency-chart"].forEach(hideChart);
    renderAreas(performed);
    renderFeedbackChart(entries, buckets);
    renderLiked(entries);
    renderHours(performed);
};

onSegment(statsPeriod, "period", (value) => {
    period = value;
    rangeDate = dateKey();
    renderStats();
});

statsRange.onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    shiftRange(Number(button.dataset.add));
    renderStats();
};

let chartsWidth = window.innerWidth;
window.addEventListener(
    "resize",
    debounce(() => {
        if (window.innerWidth === chartsWidth) return;
        chartsWidth = window.innerWidth;
        if (currentPage === "stats") renderStats();
    }, 200),
);

// ==========================================================================
// 20. SETTINGS
// ==========================================================================

const renderSettings = () => {
    resetPreferencesButton.disabled = !activeChild();
    hide(cloudBox, restoreBox);
    restoreKey.value = "";
};

const askImport = (imported, text) => {
    if (!isValidImport(imported)) return showMessage(S.importError);
    showModal(
        text,
        () => {
            importData(imported);
            renderPage("calendar");
        },
        S.importConfirm,
    );
};

exportButton.onclick = exportData;
importButton.onclick = () => importInput.click();

importInput.onchange = async () => {
    const file = importInput.files[0];
    importInput.value = "";
    if (!file) return;
    askImport(await file.text().then(JSON.parse).catch(() => null), S.importQuestion);
};

/* --- Copy on the server --- */

// The key: 32 characters without I, L, O, U. The first 12 are the id of the copy on the server,
// the other 20 are the password, which never leaves the browser
const KEY_ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz";

const keyText = (key) => key.match(/.{4}/g).join("-");

// The key with or without hyphens, in any case
const parseKey = (text) => {
    const key = text.toLowerCase().replace(/[\s-]/g, "");
    return key.length === 32 && [...key].every((c) => KEY_ALPHABET.includes(c)) ? key : null;
};

// One key per browser: saving again replaces the same copy
const getCloudKey = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const key = localStorage.getItem(CLOUD_KEY) ?? [...bytes].map((b) => KEY_ALPHABET[b % 32]).join("");
    localStorage.setItem(CLOUD_KEY, key);
    return key;
};

// AES-GCM with the SHA-256 of the password
const cipherOf = async (key) => {
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key.slice(12)));
    return crypto.subtle.importKey("raw", hash, "AES-GCM", false, ["encrypt", "decrypt"]);
};

// base64 of the IV and the encrypted data; the IV is new each time, using it twice would reveal the data
const encrypt = async (key, value) => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const text = new TextEncoder().encode(JSON.stringify(value));
    const encrypted = await crypto.subtle.encrypt({name: "AES-GCM", iv}, await cipherOf(key), text);
    return btoa([...iv, ...new Uint8Array(encrypted)].map((b) => String.fromCharCode(b)).join(""));
};

// Fails on a wrong password
const decrypt = async (key, base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const text = await crypto.subtle.decrypt({name: "AES-GCM", iv: bytes.slice(0, 12)}, await cipherOf(key), bytes.slice(12));
    return JSON.parse(new TextDecoder().decode(text));
};

// The icon turns into a check mark for a second when the key is copied
const copyCloudKey = async () => {
    const icon = cloudCopy.querySelector("use");
    try {
        await navigator.clipboard.writeText(cloudKeyLine.textContent);
        icon.setAttribute("href", "sprite.svg#ok");
        setTimeout(() => icon.setAttribute("href", "sprite.svg#copy"), 1000);
    } catch {
        // the key stays on the screen and can be copied by hand
    }
};

cloudCopy.onclick = copyCloudKey;

// A second tap hides the key
cloudSave.onclick = async () => {
    if (cloudBox.classList.toggle("hidden")) return;
    const key = getCloudKey();
    const showStatus = (text, failed = false) => {
        cloudStatus.textContent = text;
        cloudStatus.classList.toggle("red", failed);
    };
    cloudKeyLine.textContent = keyText(key);
    showStatus(S.cloudSaving);
    copyCloudKey(); // before the request: later the browser would not allow it
    const body = JSON.stringify({id: key.slice(0, 12), data: await encrypt(key, data)});
    const response = await fetch(CLOUD_API_URL, {method: "POST", body}).catch(() => null);
    showStatus(response?.ok ? S.cloudSaved : S.cloudFailed, !response?.ok);
};

restoreButton.onclick = () => {
    if (!restoreBox.classList.toggle("hidden")) restoreKey.focus();
};

restoreApply.onclick = async () => {
    const key = parseKey(restoreKey.value);
    if (!key) return showMessage(S.cloudWrongKey);
    const response = await fetch(`${CLOUD_API_URL}?id=${key.slice(0, 12)}`).catch(() => null);
    if (!response?.ok) return showMessage(response?.status === 404 ? S.cloudNotFound : S.cloudFailed);
    const copy = await response.json().then((r) => decrypt(key, r.data)).catch(() => null);
    if (!copy) return showMessage(S.cloudWrongKey);
    askImport(copy, S.restoreQuestion);
};

resetPreferencesButton.onclick = () => {
    const child = activeChild();
    showModal(S.resetQuestion(child.name), () => resetInferredPreferences(child), S.resetConfirm);
};

deleteAllButton.onclick = () =>
    confirmDelete(S.deleteAllQuestion, () => {
        deleteAllData();
        refreshCatalogue();
        renderPage("calendar");
    });

// ==========================================================================
// 21. NAVIGATION
// ==========================================================================

const renderers = {
    calendar: renderCalendar,
    activity: renderActivity,
    search: renderActivities,
    create: renderCreate,
    stats: renderStats,
    child: renderChild,
    settings: renderSettings,
};

const render = () => {
    renderHeader();
    renderers[currentPage]();
};

const renderPage = (name) => {
    if (name !== "child") childFormNew = false;
    if (name !== "activity") sharedActivity = null;
    currentPage = name;
    Object.entries(pages).forEach(([key, section]) => show(section, key === name));
    show(navBar, !["activity", "search", "create"].includes(name));
    navButtons.forEach((button) => {
        const active = button.dataset.page === name;
        button.classList.toggle("active", active);
        if (active) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    render();
};

nav.onclick = (event) => {
    const button = event.target.closest("button");
    if (!button?.dataset.page) return;
    if (button.dataset.page === "activity") {
        editingRecId = null;
        activityDate = selectedDate || dateKey();
    }
    renderPage(button.dataset.page);
};

// ==========================================================================
// 22. INIT
// ==========================================================================

document.querySelectorAll("input:not([type=file], [type=range])").forEach((input) => {
    input.setAttribute("readonly", "true");
    input.addEventListener("focus", () => input.removeAttribute("readonly"));
});

(async () => {
    translatePage();
    loadData();
    await loadCatalogue();
    const timed = data.recommendations.find((rec) => rec.id === data.playTimer?.recId);
    if (timed) {
        data.activeChildId = timed.childId;
        editingRecId = timed.id;
    }
    if (!openSharedActivity()) renderPage(timed ? "activity" : "calendar");
    setInterval(renderPlayTimer, 1000);
    if (navigator.serviceWorker) {
        // A new version is shown at once, unless this is the first install or a form is being filled in
        const updating = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.register("sw.js", {updateViaCache: "none"});
        navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (updating && !["activity", "create", "child"].includes(currentPage)) location.reload();
        });
    }

    // the date changes while the app stays open: refresh age and the daily screen
    let renderedDay = dateKey();
    document.addEventListener("visibilitychange", () => {
        if (document.hidden || dateKey() === renderedDay) return;
        renderedDay = dateKey();
        quick = [];
        render();
    });
})();
