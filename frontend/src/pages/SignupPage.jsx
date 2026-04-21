import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { BeatLoader } from "react-spinners";

const SignupPage = () => {
    const navigate = useNavigate();
    const [fromData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        avatar: "",
    });
    const [loading, setLoading] = useState(false);

    const signupUser = async () => {
        setLoading(true);
        try {
            let res = await axios.post(
                "http://localhost:8080/api/auth/signup",
                fromData,
                { withCredentials: true },
            );

            Swal.fire({
                title: "Signup Success!",
                icon: "success",
                draggable: true,
            });

            navigate("/");
        } catch (error) {
            console.log(error.response.data.message);

            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: "Something went wrong!",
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
        signupUser();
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
                        Create new Account!
                    </h1>
                    <p className="mt-2 text-center text-sm text-slate-600">
                        A calm, modern workspace for real-time conversations.
                    </p>

                    <div className="mt-5 space-y-4 text-left">
                        <form onSubmit={handleOnSubmit}>
                            <div>
                                <label
                                    htmlFor="name"
                                    className="text-sm font-semibold text-slate-800"
                                >
                                    Name
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    placeholder="e.g. aditya"
                                    type="text"
                                    value={fromData.name}
                                    onChange={handleOnchange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none ring-indigo-500/20 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4"
                                />
                            </div>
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
                            <div>
                                <label
                                    htmlFor="avatar"
                                    className="text-sm font-semibold text-slate-800"
                                >
                                    Avatar
                                </label>
                                <input
                                    id="avatar"
                                    name="avatar"
                                    placeholder="e.g. aditya"
                                    type="text"
                                    value={fromData.avatar}
                                    onChange={handleOnchange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none ring-indigo-500/20 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4"
                                />
                            </div>

                            <button
                                className="flex w-full items-center justify-center rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 mt-8"
                                disabled={loading}
                            >
                                {loading ? <BeatLoader /> : "Signup"}
                            </button>
                        </form>
                    </div>
                    <p className="text-sm text-gray-600 pt-5 text-center">
                        Already have a account?{" "}
                        <a
                            href="/"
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
};

export default SignupPage;
