
import * as yup from "yup";

export const registerSchema = yup.object({
  cedula: yup
    .string()
    .required("La cédula es obligatoria")
    .matches(/^\d+$/, "La cédula solo debe contener números"),
  name: yup
    .string()
    .required("El nombre es obligatorio")
    .min(2, "El nombre es muy corto"),
  email: yup
    .string()
    .required("El correo es obligatorio")
    .email("El correo no es válido"),
  password: yup
    .string()
    .required("La contraseña es obligatoria")
    .min(6, "La contraseña debe tener mínimo 6 caracteres"),
  role: yup.string().optional(), // "client" por defecto en el frontend
});

export const loginSchema = yup.object({
  email: yup
    .string()
    .required("El correo es obligatorio")
    .email("El correo no es válido"),
  password: yup
    .string()
    .required("La contraseña es obligatoria")
    .min(6, "La contraseña debe tener mínimo 6 caracteres"),
});

