import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";
import { BeatLoader } from "react-spinners";

function LoginPage() {
    const navigate = useNavigate();
    const [fromData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);

    const loginUser = async () => {
        setLoading(true);
        try {
            let res = await axios.post(
                "http://localhost:8080/api/auth/login",
                fromData,
                { withCredentials: true },
            );

            localStorage.setItem("id", res.data.user.id);
            localStorage.setItem("name", res.data.user.name);

            Swal.fire({
                title: "Signup Success!",
                icon: "success",
                draggable: true,
            });

             navigate("/chat");
        } catch (error) {
            console.log(error.response.data.message);

            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error?.response?.data?.message || "Something went wrong!",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleOnchange = (e) => {
        let { name, value } = e.target;
        setFormData({
            ...fromData,
            [name]: value,
        });
    };

    const handleOnSubmit = (e) => {
        e.preventDefault();
        loginUser();
    };

    return (
        <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-linear-to-br from-slate-50 via-white to-indigo-50 px-4 py-10 font-sans">
            <div
                className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl"
                aria-hidden="true"
            />

            <div className="relative w-full max-w-md">
                <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-8 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5 backdrop-blur">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-600 to-sky-500 text-lg font-bold text-white shadow-lg shadow-indigo-600/25">
                        PC
                    </div>
                    <h1 className="mt-5 text-center text-2xl font-bold tracking-tight text-slate-900">
                        Welcome Back!
                    </h1>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        A calm, modern workspace for real-time conversations.
                    </p>

                    <div className="mt-5 space-y-4 text-left">
                        <form onSubmit={handleOnSubmit}>
                            <div>
                                <label
                                    htmlFor="email"
                                    className="text-sm font-semibold text-slate-800"
                                >
                                    email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    placeholder="e.g. aditya@gmail.com"
                                    type="email"
                                    value={fromData.email}
                                    onChange={handleOnchange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none ring-indigo-500/20 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="password"
                                    className="text-sm font-semibold text-slate-800"
                                >
                                    password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    placeholder="********"
                                    type="password"
                                    value={fromData.password}
                                    onChange={handleOnchange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none ring-indigo-500/20 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4"
                                />
                            </div>
                            <button
                                disabled={loading}
                                className="flex w-full items-center justify-center rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 mt-8"
                            >
                                {loading ? <BeatLoader /> : "Login"}
                            </button>
                        </form>
                    </div>
                    <p className="text-sm text-gray-600 pt-5 text-center">
                        Create a new account?{" "}
                        <a
                            href="/signup"
                            className="text-blue-600 font-medium hover:text-blue-700 hover:underline transition"
                        >
                            Sign up
                        </a>
                    </p>
                </div>

                <p className="mt-6 text-center text-xs text-slate-500">
                    © {new Date().getFullYear()} PulseChat — interface concept
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
