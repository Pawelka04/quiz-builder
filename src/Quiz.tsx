import { useState, useEffect } from "react";

interface Question {
    id?: number;
    text: string;
    opts: string[];
    right: number;
}

interface QuizItem {
    id: number;
    title: string;
    questions: Question[];
}

const API = "http://localhost/quiz-api";

export default function  Quiz() {
    const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
    const [view, setView] = useState<"list" | "create" | "play">("list");
    const [title, setTitle] = useState<string>("");
    const [qText, setQText] = useState<string>("");
    const [opts, setOpts] = useState<string[]>(["", "", "", ""]);
    const [right, setRight] = useState<number>(0);
    const [draft, setDraft] = useState<Question[]>([]);
    const [play, setPlay] = useState<QuizItem | null>(null);
    const [idx, setIdx] = useState<number>(0);
    const [score, setScore] = useState<number>(0);

    const load = () => {
        fetch(API + "/get_quizzes.php").then((r) => r.json()) 
        .then((data: QuizItem[]) =>
        setQuizzes(data))
        .catch((err) => console.error("API error:", err));
    };

    useEffect(() => { load(); }, []);

    // блок добавление вопроса, сохранение и удаление

    const addQ = () => {
        if (!qText || !opts[0] || !opts[1] || !opts[2] || !opts[3]) {
            alert("Заполни вопрос и 4 варианта");
            return;
        }
        setDraft([...draft, { text: qText, opts, right }]);
        setQText("");
        setOpts(["", "", "", ""]);
        setRight(0);
    };

    const saveQuiz = () => {
        // 1. Берем то, что уже было добаввлено через +вопрос
        let allQuestions = [...draft];

        // 2. Проверяем, есть ли что-то в текущих полях вопроса
        const hasCurrentQuestion = qText.trim() !== "" ||
        opts.some((o) => o.trim() !== "");

        if (hasCurrentQuestion) {
            // Если начал заполнять текущий вопрос, но забыл поле - предупредим
            if (!qText.trim() || opts.some((o) => o.trim() === "")) {
                alert("Заполни текст вопроса и все 4 варианта (или очисти поля)");
                return;
            }
            // Автоматически добавляем текущий вопрос в список
            allQuestions.push({
                text: qText.trim(),
                opts: opts.map((o) => o.trim()), right,
            });
        }

        // 3. Проверяем, что есть название и хотя бы один вопрос
        if (!title.trim() || allQuestions.length === 0) {
            alert("Нужно название и хотя бы один вопрос");
            return;
        }

        // 4. Отправляем все на сервер
        fetch(API + "/add_quiz.php", {
            method: "POST",
            headers: { "Content-Type": "aplication/json" },
            body: JSON.stringify({ title: title.trim(), questions: allQuestions}),
        })
        .then((r) => r.json())
        .then((res) => {
            if (res.error) {
                alert("Ошибка сервера: " + res.error);
                return;
            }
            // Очищаем все поля после успешного сохранения
        setTitle("");
        setDraft([]);
        setQText("");
        setOpts(["", "", "", ""]);
        setRight(0);
        setView("list");
        load();
        })
        .catch((err) => {
            console.error("Ошибка fetch:", err);
            alert("Не удалось связаться с сервером");
        });
    };

    const delQuiz = (id: number) => {
        fetch(API + "/delete_quiz.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        })
        .then((r) => r.json())
        .then((res) => {
            console.log("Ответ delete:", res);
            if (res.error) {
                alert("Ошибка удаления: " + res.error);
                return;
            }
            load();
        })
        .catch((err) => {
            console.error("Ошибка fetch delete:", err);
            alert("Не удалось связаться с сервером при удалении");
        });
    };

    //блок старта и проверки ответов
    const start = (quiz: QuizItem) => {
        const mixed = [...quiz.questions].sort(() => Math.random() - 0.5);
        setPlay({ ...quiz, questions: mixed });
        setIdx(0);
        setScore(0);
        setView("play");
    };

    const answer = (i: number) => {
        if (!play) return;
        const q = play.questions[idx];
        fetch(API + "/check_answer.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question_id: q.id, answer: i }),
        })
        .then((r) => r.json())
        .then((res) => {
            const next = score + (res.correct ? 1 : 0);
            setScore(next);
            if (idx + 1 < play.questions.length) {
                setIdx(idx + 1);
            } else {
                alert("Результат: " + next + " из " + play.questions.length);
                setView("list");
            }
        });
    };

    // блок 4 экран создания
    if (view === "create") {
        return (
            <div>
                <button onClick={() => setView("list")}>Назад</button>
                <h2>Новый опрос</h2>
                <input placeholder="Название" value={title} onChange={(e) => 
                    setTitle(e.target.value)} />
                <p>Вопросов: {draft.length}</p>
                <input placeholder="Вопрос" value={qText} onChange={(e) =>
                setQText(e.target.value)} />
                {opts.map((o, i) => (
                    <input 
                    key={i}
                    placeholder={"Вариант " + (i + 1)}
                    value={o}
                    onChange={(e) => {
                        const copy = [...opts];
                        copy[i] = e.target.value;
                        setOpts(copy);
                    }} 
                    />
                ))}
                <select value={right} onChange={(e) =>
                    setRight(Number(e.target.value))}>
                        <option value={0}>Верный 1</option>
                        <option value={1}>Верный 2</option>
                        <option value={2}>Верный 3</option>
                        <option value={3}>Верный 4</option>
                    </select>
                    <button onClick={addQ}>+Вопрос</button>
                    <button onClick={saveQuiz}>Сохранить</button>
            </div>
        );
    }


    //экран прохождения
    if (view === "play" && play) {
        const q = play.questions[idx];
        return (
            <div>
                <h2>{play.title}</h2>
                <p>{idx + 1} / {play.questions.length}</p>
                <h3>{q.text}</h3>
                {q.opts.map((o, i) => (
                    <button key={i} onClick={() => answer(i)}>{o}</button>
                ))}
            </div>
        );
    }

    // экран списка
    return (
        <div>
            <h1>Опросники</h1>
            <button onClick={() => setView("create")}>+ Создать</button>
            {quizzes.map((q) => (
                <div key={q.id}>
                    <b>{q.title}</b>
                    ({q.questions.length})
                    <button onClick={() => start(q)}>Пройти</button>
                    <button onClick={() => delQuiz(q.id)}>Удалить</button>
                </div>
            ))}
        </div>
    );
}