"use client";
import { getClasses, getMemberByDNI } from "@/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAttendance } from "@/contexts/AttendanceContext";
import { useDebounce } from "@/hooks/useDebounce";
import { UserCheck } from "lucide-react";
import { useEffect, useState } from "react";

export const AttendanceForm = () => {
  const { addAttendance } = useAttendance();
  const [dni, setDni] = useState("");
  const [memberName, setMemberName] = useState("");
  const [selectedMember, setSelectedMember] = useState<{ id: string, fullname: string, dni: string } | null>(null);
  const [selectedClass, setSelectedClass] = useState<{ id: string; name: string } | null>(null);
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([]);
  const [members, setMembers] = useState<{ id: string, fullname: string, dni: string }[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const debouncedDni = useDebounce(dni, 600); // Espera 600ms antes de buscar

  useEffect(() => {
    getClasses().then(setClasses);
  }, []);

  useEffect(() => {
    const fetchMembers = async () => {
      if (!debouncedDni.trim()) {
        setMembers([]);
        return;
      }
      setLoadingMembers(true);
      try {
        const res = await getMemberByDNI(debouncedDni.trim());
        setMembers(res);
      } catch (error) {
        console.error("Error buscando miembros:", error);
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
  }, [debouncedDni]);

  const handleAttendanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedMember?.id) return alert("Debe seleccionar un miembro.");
    const claseId = selectedClass?.id && selectedClass.id !== "none" ? selectedClass.id : "";

    addAttendance(selectedMember.id, claseId, new Date().toISOString());

    // Reiniciar formulario
    setDni("");
    setMemberName("");
    setSelectedMember(null);
    setSelectedClass(null);
    setMembers([]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          Registrar Asistencia
        </CardTitle>
        <CardDescription>Busca al miembro por DNI para registrar su asistencia</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleAttendanceSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {/* Buscar por DNI */}
            <div className="space-y-2 relative">
              <Label htmlFor="dni">DNI del Miembro *</Label>
              <Input
                id="dni"
                placeholder="Ej: 40123456"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                required
              />

              {/* Mostrar resultados debajo del input */}
              {loadingMembers && (
                <div className="absolute bg-white border rounded-md p-2 mt-1 w-full text-sm text-gray-500">
                  Buscando...
                </div>
              )}

              {!loadingMembers && members.length > 0 && (
                <ul className="absolute bg-white border rounded-md shadow-md mt-1 w-full z-10">
                  {members.map((m) => (
                    <li
                      key={m.id}
                      className="p-2 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setSelectedMember(m);
                        setMemberName(m.fullname);
                        setDni(m.dni); // por si querés que el input se complete con el ID real
                        setMembers([]);
                      }}
                    >
                      {m.dni}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Nombre */}
            <div className="space-y-2">
              <Label htmlFor="memberName">Nombre Completo</Label>
              <Input id="memberName" readOnly placeholder="Nombre del miembro" value={memberName} />
            </div>

            {/* Clase */}
            <div className="space-y-2">
              <Label htmlFor="class">Clase (Opcional)</Label>
              <Select
                value={selectedClass?.id || ""}
                onValueChange={(value) => {
                  if (value === "none") {
                    setSelectedClass({ id: "none", name: "Sin clase específica" });
                  } else {
                    const found = classes.find((c) => c.id === value);
                    if (found) setSelectedClass(found);
                  }
                }}
              >
                <SelectTrigger id="class" className="w-full">
                  <SelectValue placeholder="Selecciona una clase" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin clase específica</SelectItem>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" className="w-full md:w-auto">
            <UserCheck className="mr-2 h-4 w-4" />
            Registrar Asistencia
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
