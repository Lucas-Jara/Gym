"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/AuthContext"
import { redirect } from "next/navigation"
import React, { useEffect, useState } from "react"

export const LoginForm = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { login, isAuthenticated } = useAuth();

    useEffect(()=> {
        if(isAuthenticated){
            redirect("/pagos")
        }
    }, [])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (login(email, password)) {
            window.alert("Inicio de sesión exitoso");
            setEmail("");
            setPassword("");
            redirect("/pagos")
        } else {
            window.alert("Credenciales inválidas");
        }
    };

    return (
        <Card>
            <form onSubmit={handleSubmit}>
                <CardContent className="sm:max-w-[425px]">
                    <CardHeader>
                        <CardTitle>
                            Iniciar Sesión
                        </CardTitle>
                        <CardDescription>
                            Solo el administrador puede iniciar sesión.
                        </CardDescription>
                    </CardHeader>
                    <div className="grid gap-4">
                        <div className="grid gap-3">
                            <Label htmlFor="email">Correo</Label>
                            <Input id="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="password">Contraseña</Label>
                            <Input id="password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                        </div>
                    </div>
                    <CardFooter className="mt-4">
                        <div className="flex justify-end gap-4">
                            <Button variant="outline">Cancelar</Button>
                            <Button type="submit" onClick={handleSubmit}>
                                Iniciar Sesión
                            </Button>
                        </div>
                    </CardFooter>
                </CardContent>
            </form>
        </Card >
    )
}
