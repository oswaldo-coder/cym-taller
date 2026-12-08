// @ts-nocheck
import React, { useState, useMemo, useEffect } from "react";
import * as L from "lucide-react";
import { supabase } from "./supabase";

    

    // Adaptador ligero de iconos Lucide para HTML directo
    const Icon = ({ name, className = "w-4 h-4" }) => {
      const C = L[name];
      return C ? <C className={className} /> : null;
    };

    const DEVICE_CATEGORIES = [
      "Laptops",
      "Celulares",
      "Tablets",
      "Computadoras",
      "Impresoras",
      "Componentes"
    ];

    const TECH_STATUS_OPTIONS = ["Disponible", "En Taller", "Ocupado", "Inactivo"];

    const ACCESSORIES_LIST = [
      "Cargador/Cable",
      "Batería",
      "Funda/Maletín",
      "Caja",
      "Mouse/Teclado",
      "Chip/MicroSD"
    ];

    const PHYSICAL_STATES_LIST = [
      "Buen estado",
      "Rayaduras",
      "Golpes/Fisuras",
      "Faltan tornillos/piezas",
      "Pantalla dañada"
    ];

    const PAYMENT_METHODS = [
      "Efectivo",
      "Yape",
      "Plin",
      "Transferencia",
      "Tarjeta"
    ];

    const SERVICIO_STATUSES = [
      { code: "INGRESADO", label: "1. Ingresado", color: "bg-zinc-100 text-zinc-700 border-zinc-200" },
      { code: "EN_DIAGNOSTICO", label: "2. En Diagnóstico", color: "bg-sky-50 text-sky-700 border-sky-200" },
      { code: "EN_REPARACION", label: "3. En Reparación", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
      { code: "LISTO_PARA_ENTREGA", label: "4. Listo para Entrega", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
      { code: "ENTREGADO", label: "5. Entregado", color: "bg-zinc-900 text-white border-zinc-900" }
    ];

    const GARANTIA_STATUSES = [
      { code: "INGRESADO_GARANTIA", label: "1. Ingresado Garantía", color: "bg-sky-50 text-sky-700 border-sky-200" },
      { code: "EVALUACION_GARANTIA", label: "2. Evaluación Técnica", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
      { code: "ENVIADO_A_STA", label: "3. En Trámite STA (Marca)", color: "bg-blue-50 text-blue-700 border-blue-200" },
      { code: "LISTO_ENTREGA_GARANTIA", label: "4. Listo para Entrega", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
      { code: "ENTREGADO", label: "5. Entregado", color: "bg-zinc-900 text-white border-zinc-900" }
    ];

    const ALL_STATUSES_MAP = [...SERVICIO_STATUSES, ...GARANTIA_STATUSES].reduce((acc, st) => {
      acc[st.code] = st;
      return acc;
    }, {});

    const BILLING_RULES = [
      { id: "SERVICIO_APROBADO", label: "Servicio aprobado / ejecutado (Diagnóstico S/ 0)" },
      { id: "COTIZACION_RECHAZADA", label: "Cotización rechazada (Cobra mín. diagnóstico S/ 30)" },
      { id: "IRREPARABLE", label: "Sin solución / Irreparable (Cobra diagnóstico S/ 30)" },
      { id: "GARANTIA_SERVICIO_60D", label: "Reingreso Garantía Servicio ≤60d (Mano de obra S/ 0)" },
      { id: "GARANTIA_VALIDA_STA", label: "Garantía de Marca aprobada (S/ 0 al cliente)" },
      { id: "STA_FALLA_USUARIO", label: "STA dictamina falla de usuario (Gestión admin. S/ 40)" }
    ];

    const INITIAL_USERS = [
      {
        id: "usr-oswaldo",
        username: "oswaldo",
        password: "",
        name: "Oswaldo Rosas",
        phone: "959378700",
        role: "SUPER_ADMIN",
        roleLabel: "Super Administrador",
        specialty: "Dirección General, Recepción y Caja",
        status: "Disponible"
      },
      {
        id: "usr-jose",
        branch: "Sucursal 1",
        username: "jose",
        password: "",
        name: "Jose Erazo",
        phone: "948112233",
        role: "TECNICO",
        roleLabel: "Técnico de Taller",
        specialty: "Laptops, Computadoras y Componentes",
        status: "Disponible"
      },
      {
        id: "usr-david",
        branch: "Sucursal 1",
        username: "david",
        password: "",
        name: "David Gomez",
        phone: "976223344",
        role: "TECNICO",
        roleLabel: "Técnico de Taller",
        specialty: "Celulares, Tablets y Microsoldadura",
        status: "En Taller"
      },
      {
        id: "usr-fabricio",
        branch: "Sucursal 2",
        username: "fabricio",
        password: "",
        name: "Fabricio Riveros",
        phone: "959334455",
        role: "TECNICO",
        roleLabel: "Técnico de Taller",
        specialty: "Impresoras, Garantías (RMA) y Hardware",
        status: "Disponible"
      }
    ];

    const INITIAL_ORDERS = [
      {
        id: "ORD-000101",
        createdAt: "2026-12-01 09:45",
        createdTimestamp: Date.now() - 3600000 * 24,
        createdById: "usr-oswaldo",
        flowType: "SERVICIO",
        status: "EN_REPARACION",
        technicianId: "usr-jose",
        technicianName: "Jose Erazo",
        customer: {
          name: "Carlos Mendoza Ruiz",
          dniRuc: "45892310",
          phone: "948771203",
          email: "cmendoza@gmail.com"
        },
        device: {
          category: "Laptops",
          brand: "Lenovo",
          model: "ThinkPad E14 Gen 4",
          serial: "PF3X992K",
          password: "123456"
        },
        accessories: ["Cargador/Cable", "Funda/Maletín"],
        physicalState: ["Rayaduras"],
        reportedIssue: "No enciende tras caída de tensión; el LED de carga parpadea en naranja.",
        diagnosis: "Cortocircuito en línea primaria de 19V y batería inflada. Se cotizó cambio de MOSFET + batería original.",
        billingRule: "SERVICIO_APROBADO",
        items: [
          { id: "it-1", desc: "Reparación placa madre (línea 19V)", price: 180 },
          { id: "it-2", desc: "Batería original Lenovo 45Wh", price: 220 }
        ],
        advancePayment: 100,
        photos: [],
        history: [
          {
            id: "hist-101-1",
            date: "2026-12-01 09:45",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Orden registrada en recepción y asignada a Jose Erazo."
          },
          {
            id: "hist-101-2",
            date: "2026-12-01 11:10",
            user: "Jose Erazo",
            role: "Técnico de Taller",
            action: "Estado cambiado a En Reparación · Se agregaron repuestos y diagnóstico."
          }
        ]
      },
      {
        id: "ORD-000102",
        createdAt: "2026-12-01 11:20",
        createdTimestamp: Date.now() - 3600000 * 22,
        createdById: "usr-oswaldo",
        flowType: "SERVICIO",
        status: "LISTO_PARA_ENTREGA",
        technicianId: "usr-jose",
        technicianName: "Jose Erazo",
        customer: {
          name: "Inversiones Norte SAC",
          dniRuc: "20604589123",
          phone: "949112200",
          email: "soporte@inorte.pe"
        },
        device: {
          category: "Computadoras",
          brand: "PC Armada",
          model: "Core i7-13700 / RTX 4060",
          serial: "CYM-PC-8821",
          password: "Sin clave"
        },
        accessories: ["Cargador/Cable"],
        physicalState: ["Buen estado"],
        reportedIssue: "Se apaga sola al renderizar video en Premiere después de 15 minutos.",
        diagnosis: "Sobrecalentamiento de CPU (98°C). Pasta térmica seca y bomba de refrigeración líquida obstruida.",
        billingRule: "SERVICIO_APROBADO",
        items: [
          { id: "it-3", desc: "Mantenimiento preventivo completo + pasta Arctic MX-6", price: 90 },
          { id: "it-4", desc: "Cooler torre DeepCool AK400", price: 165 }
        ],
        advancePayment: 0,
        photos: [],
        history: [
          {
            id: "hist-102-1",
            date: "2026-12-01 11:20",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Orden registrada y asignada a Jose Erazo."
          },
          {
            id: "hist-102-2",
            date: "2026-12-01 17:30",
            user: "Jose Erazo",
            role: "Técnico de Taller",
            action: "Estado cambiado a Listo para Entrega."
          }
        ]
      },
      {
        id: "ORD-000103",
        createdAt: "2026-12-02 09:15",
        createdTimestamp: Date.now() - 3600000 * 10,
        createdById: "usr-oswaldo",
        flowType: "SERVICIO",
        status: "EN_DIAGNOSTICO",
        technicianId: "usr-jose",
        technicianName: "Jose Erazo",
        customer: {
          name: "Lucía Paredes Vela",
          dniRuc: "72345618",
          phone: "987654321",
          email: ""
        },
        device: {
          category: "Componentes",
          brand: "MSI",
          model: "GeForce RTX 3070 Ventus 2X",
          serial: "602-V390-45SB",
          password: ""
        },
        accessories: ["Caja"],
        physicalState: ["Buen estado"],
        reportedIssue: "Muestra artefactos verdes en pantalla al iniciar juegos pesados.",
        diagnosis: "En prueba de memorias VRAM (MATS/MODS) para identificar módulo defectuoso.",
        billingRule: "SERVICIO_APROBADO",
        items: [],
        advancePayment: 0,
        photos: [],
        history: [
          {
            id: "hist-103-1",
            date: "2026-12-02 09:15",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Orden registrada y asignada a Jose Erazo."
          }
        ]
      },
      {
        id: "ORD-000104",
        createdAt: "2026-12-01 15:10",
        createdTimestamp: Date.now() - 3600000 * 18,
        createdById: "usr-oswaldo",
        flowType: "SERVICIO",
        status: "EN_DIAGNOSTICO",
        technicianId: "usr-david",
        technicianName: "David Gomez",
        customer: {
          name: "Andrea Salazar Torres",
          dniRuc: "70998123",
          phone: "951234890",
          email: "asalazar@outlook.com"
        },
        device: {
          category: "Celulares",
          brand: "Samsung",
          model: "Galaxy S23 Ultra",
          serial: "354890112233445",
          password: "Patrón L"
        },
        accessories: ["Funda/Maletín"],
        physicalState: ["Golpes/Fisuras", "Pantalla dañada"],
        reportedIssue: "Pantalla negra tras caída, el equipo vibra y suena al recibir llamadas.",
        diagnosis: "Módulo AMOLED fisurado internamente. Placa y cámaras operativas. Cotización enviada por WhatsApp.",
        billingRule: "SERVICIO_APROBADO",
        items: [
          { id: "it-5", desc: "Cambio de pantalla Service Pack Original S23 Ultra", price: 890 }
        ],
        advancePayment: 0,
        photos: [],
        history: [
          {
            id: "hist-104-1",
            date: "2026-12-01 15:10",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Orden registrada y asignada a David Gomez."
          },
          {
            id: "hist-104-2",
            date: "2026-12-01 16:20",
            user: "David Gomez",
            role: "Técnico de Taller",
            action: "Estado cambiado a En Diagnóstico (Cotización S/ 890 enviada)."
          }
        ]
      },
      {
        id: "ORD-000105",
        createdAt: "2026-12-02 10:05",
        createdTimestamp: Date.now() - 3600000 * 9,
        createdById: "usr-david",
        flowType: "SERVICIO",
        status: "EN_REPARACION",
        technicianId: "usr-david",
        technicianName: "David Gomez",
        customer: {
          name: "Diego Castro León",
          dniRuc: "44120987",
          phone: "943887766",
          email: ""
        },
        device: {
          category: "Tablets",
          brand: "Apple",
          model: "iPad Air 5ta Gen (M1)",
          serial: "DLX89234KP",
          password: "2580"
        },
        accessories: ["Funda/Maletín"],
        physicalState: ["Buen estado"],
        reportedIssue: "No carga con ningún cable USB-C; se quedó en 0%.",
        diagnosis: "Pin de carga USB-C sulfatado y IC de carga Tristar/CD3217 con fuga.",
        billingRule: "SERVICIO_APROBADO",
        items: [
          { id: "it-6", desc: "Reemplazo flex de carga USB-C + microsoldadura IC", price: 240 }
        ],
        advancePayment: 50,
        photos: [],
        history: [
          {
            id: "hist-105-1",
            date: "2026-12-02 10:05",
            user: "David Gomez",
            role: "Técnico de Taller",
            action: "Orden registrada en recepción (Adelanto S/ 50)."
          }
        ]
      },
      {
        id: "ORD-000106",
        createdAt: "2026-11-30 16:40",
        createdTimestamp: Date.now() - 3600000 * 48,
        createdById: "usr-oswaldo",
        flowType: "SERVICIO",
        status: "LISTO_PARA_ENTREGA",
        technicianId: "usr-david",
        technicianName: "David Gomez",
        customer: {
          name: "Sofía Morales Quispe",
          dniRuc: "74551209",
          phone: "992110044",
          email: "smorales@gmail.com"
        },
        device: {
          category: "Celulares",
          brand: "Xiaomi",
          model: "Redmi Note 13 Pro",
          serial: "865432098712345",
          password: "1998"
        },
        accessories: ["Chip/MicroSD"],
        physicalState: ["Rayaduras"],
        reportedIssue: "Se reinicia en el logo de MIUI constantemente.",
        diagnosis: "Botón de encendido en corto y memoria casi llena. Se reemplazó flex power sin pérdida de datos.",
        billingRule: "SERVICIO_APROBADO",
        items: [
          { id: "it-7", desc: "Cambio de flex power/volumen + limpieza placa", price: 85 }
        ],
        advancePayment: 0,
        photos: [],
        history: [
          {
            id: "hist-106-1",
            date: "2026-11-30 16:40",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Orden registrada y asignada a David Gomez."
          }
        ]
      },
      {
        id: "ORD-000107",
        createdAt: "2026-12-01 10:30",
        createdTimestamp: Date.now() - 3600000 * 20,
        createdById: "usr-oswaldo",
        flowType: "GARANTIA",
        status: "ENVIADO_A_STA",
        technicianId: "usr-fabricio",
        technicianName: "Fabricio Riveros",
        docCompra: "F001-0004821",
        fechaCompra: "2026-06-15",
        customer: {
          name: "Estudio Contable Reyes",
          dniRuc: "20481920341",
          phone: "949556611",
          email: "admin@estudioreyes.pe"
        },
        device: {
          category: "Impresoras",
          brand: "Epson",
          model: "EcoTank L3250",
          serial: "X8AG129044",
          password: ""
        },
        accessories: ["Cargador/Cable", "Caja"],
        physicalState: ["Buen estado"],
        reportedIssue: "No imprime color magenta ni negro; tinta original Epson verificada.",
        diagnosis: "Defecto de cabezal dentro de garantía vigente (tintas originales confirmadas). Despachado a STA Epson Trujillo.",
        billingRule: "GARANTIA_VALIDA_STA",
        items: [],
        advancePayment: 0,
        photos: [],
        history: [
          {
            id: "hist-107-1",
            date: "2026-12-01 10:30",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Garantía (RMA) registrada y asignada a Fabricio Riveros."
          },
          {
            id: "hist-107-2",
            date: "2026-12-01 14:15",
            user: "Fabricio Riveros",
            role: "Técnico de Taller",
            action: "Estado cambiado a Enviado a STA (Marca)."
          }
        ]
      },
      {
        id: "ORD-000108",
        createdAt: "2026-12-02 11:50",
        createdTimestamp: Date.now() - 3600000 * 8,
        createdById: "usr-fabricio",
        flowType: "GARANTIA",
        status: "EVALUACION_GARANTIA",
        technicianId: "usr-fabricio",
        technicianName: "Fabricio Riveros",
        docCompra: "B001-0019204",
        fechaCompra: "2026-09-10",
        customer: {
          name: "Jorge Luis Villanueva",
          dniRuc: "41223344",
          phone: "966332211",
          email: ""
        },
        device: {
          category: "Laptops",
          brand: "HP",
          model: "Victus 15-fa0031dx",
          serial: "5CD3129KL0",
          password: "0000"
        },
        accessories: ["Cargador/Cable", "Caja"],
        physicalState: ["Buen estado"],
        reportedIssue: "El teclado deja de responder aleatoriamente en Windows 11.",
        diagnosis: "Verificando si corresponde a conflicto de drivers/BIOS o falla física de teclado para trámite STA.",
        billingRule: "GARANTIA_VALIDA_STA",
        items: [],
        advancePayment: 0,
        photos: [],
        history: [
          {
            id: "hist-108-1",
            date: "2026-12-02 11:50",
            user: "Fabricio Riveros",
            role: "Técnico de Taller",
            action: "Orden de Garantía ingresada para evaluación técnica."
          }
        ]
      },
      {
        id: "ORD-000109",
        createdAt: "2026-11-29 17:20",
        createdTimestamp: Date.now() - 3600000 * 72,
        createdById: "usr-oswaldo",
        flowType: "SERVICIO",
        status: "ENTREGADO",
        technicianId: "usr-fabricio",
        technicianName: "Fabricio Riveros",
        customer: {
          name: "Clínica Dental Sonrisas",
          dniRuc: "20539812001",
          phone: "944118899",
          email: "recepcion@sonrisas.pe"
        },
        device: {
          category: "Impresoras",
          brand: "Brother",
          model: "DCP-T520W",
          serial: "U65412H2N99",
          password: ""
        },
        accessories: ["Cargador/Cable"],
        physicalState: ["Buen estado"],
        reportedIssue: "Atasco constante de papel y mensaje de caja de mantenimiento llena.",
        diagnosis: "Reseteo de almohadillas, cambio de rodillo jalador de papel y purga de inyectores.",
        billingRule: "SERVICIO_APROBADO",
        items: [
          { id: "it-8", desc: "Mantenimiento sistema de arrastre + reset almohadillas", price: 120 }
        ],
        advancePayment: 0,
        paidMethod: "Yape",
        paidAt: "2026-11-30 12:15",
        photos: [],
        history: [
          {
            id: "hist-109-1",
            date: "2026-11-29 17:20",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Orden registrada y asignada a Fabricio Riveros."
          },
          {
            id: "hist-109-2",
            date: "2026-11-30 12:15",
            user: "Oswaldo Rosas",
            role: "Super Administrador",
            action: "Cobrado S/ 120.00 (Yape) y marcado como Entregado."
          }
        ]
      }
    ];

    const DEMO_PERU_DIRECTORY = {
      "45892310": { name: "CARLOS ALBERTO MENDOZA RUIZ", type: "DNI" },
      "72345618": { name: "LUCIA FERNANDA PAREDES VELA", type: "DNI" },
      "70998123": { name: "ANDREA VALERIA SALAZAR TORRES", type: "DNI" },
      "44120987": { name: "DIEGO ARMANDO CASTRO LEON", type: "DNI" },
      "74551209": { name: "SOFIA ELENA MORALES QUISPE", type: "DNI" },
      "41223344": { name: "JORGE LUIS VILLANUEVA CAMPOS", type: "DNI" },
      "12345678": { name: "JUAN PEREZ RODRIGUEZ", type: "DNI" },
      "20604589123": { name: "INVERSIONES TECNOLOGICAS NORTE S.A.C.", type: "RUC" },
      "20481920341": { name: "ESTUDIO CONTABLE REYES Y ASOCIADOS S.C.R.L.", type: "RUC" },
      "20539812001": { name: "CLINICA DENTAL SONRISAS DEL NORTE E.I.R.L.", type: "RUC" },
      "20601234567": { name: "CYM COMPUTADORAS E INGENIERIA S.A.C.", type: "RUC" }
    };

    const DEFAULT_DECOLECTA_TOKEN = "";

    function getCurrentTimestamp() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(
        2,
        "0"
      )}:${String(now.getMinutes()).padStart(2, "0")}`;
    }

    async function lookupPeruDocument(docNumber, apiToken = "") {
      const clean = docNumber.replace(/\D/g, "");
      if (clean.length !== 8 && clean.length !== 11) {
        throw new Error("El DNI debe tener 8 dígitos y el RUC 11 dígitos.");
      }

      // El token de Decolecta vive en Supabase, no en el navegador
      const { data, error } = await supabase.functions.invoke("consulta-dni", { body: { numero: clean } });
      const d = data?.data || data;
      const nombre = d?.full_name || d?.nombre_completo || d?.razon_social;
      if (!error && nombre) return { name: nombre, source: clean.length === 8 ? "RENIEC" : "SUNAT" };

      if (DEMO_PERU_DIRECTORY[clean]) {
        return {
          name: DEMO_PERU_DIRECTORY[clean].name,
          source: "Padrón de prueba"
        };
      }

      throw new Error("No se pudo consultar el documento. Escribe el nombre manualmente.");
    }

    function readFilesAsDataUrls(fileList) {
      const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
      return Promise.all(
        files.map(
          (file) =>
            new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () =>
                resolve({
                  id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                  name: file.name,
                  url: reader.result,
                  addedAt: getCurrentTimestamp()
                });
              reader.readAsDataURL(file);
            })
        )
      );
    }

    const INITIAL_CASH_MOVEMENTS = [
      {
        id: "MOV-001",
        date: "2026-12-02 09:30",
        type: "INGRESO",
        concept: "Cobro Orden #ORD-000109 — Clínica Dental Sonrisas (Brother DCP-T520W)",
        orderId: "ORD-000109",
        method: "Yape",
        amount: 120
      },
      {
        id: "MOV-002",
        date: "2026-12-02 10:15",
        type: "INGRESO",
        concept: "Adelanto Orden #ORD-000101 — Carlos Mendoza Ruiz",
        orderId: "ORD-000101",
        method: "Efectivo",
        amount: 100
      },
      {
        id: "MOV-003",
        date: "2026-12-02 11:00",
        type: "EGRESO",
        concept: "Compra de pasta térmica Arctic MX-6 y flux para taller",
        orderId: null,
        method: "Efectivo",
        amount: 45
      }
    ];

    function calculateOrderTotal(order) {
      const itemsSum = (order.items || []).reduce((acc, item) => acc + Number(item.price || 0), 0);
      let total = itemsSum;
      let note = "Servicios y repuestos aprobados (Diagnóstico S/ 0)";

      switch (order.billingRule) {
        case "COTIZACION_RECHAZADA":
          total = itemsSum > 0 ? itemsSum : 30;
          note = "Cotización rechazada: tarifa mínima de diagnóstico (S/ 30)";
          break;
        case "IRREPARABLE":
          total = itemsSum > 0 ? itemsSum : 30;
          note = "Sin solución / Irreparable: tarifa mínima de diagnóstico (S/ 30)";
          break;
        case "GARANTIA_SERVICIO_60D":
          total = itemsSum;
          note = "Reingreso Garantía Servicio (≤60 días): Mano de obra S/ 0";
          break;
        case "GARANTIA_VALIDA_STA":
          total = 0;
          note = "Garantía de Marca aprobada: S/ 0 al cliente";
          break;
        case "STA_FALLA_USUARIO":
          total = itemsSum + 40;
          note = "Falla de usuario dictaminada por STA: Gestión admin. S/ 40 + cotización";
          break;
        default:
          total = itemsSum;
          break;
      }

      const advance = Number(order.advancePayment || 0);
      const balance = Math.max(0, total - advance);
      return { total, advance, balance, note };
    }

    // Pega aquí la dirección web cuando publiques el sistema (ej. "https://tudominio.pe/")
    const LINK_PUBLICO = "";
    const linkSeguimiento = () => (LINK_PUBLICO || window.location.href.split("#")[0]) + "#seguimiento";

    const leer = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) || def; } catch { return def; } };
    const useSaved = (key, def) => {
      const [v, setV] = React.useState(() => leer(key, def));
      React.useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [v]);
      return [v, setV];
    };

    const BranchPicker = ({ value, onChange }) => (
      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-1">Sucursal asignada *</label>
        <div className="grid grid-cols-2 gap-2">
          {["Sucursal 1", "Sucursal 2"].map((b) => (
            <button type="button" key={b} onClick={() => onChange(b)} className={"py-2.5 rounded-xl text-sm font-black border cursor-pointer " + (value === b ? "bg-[#EE2B2B] text-white border-[#EE2B2B]" : "bg-[#F8F9FA] border-zinc-200")}>{b}</button>
          ))}
        </div>
      </div>
    );

    const ClientPage = () => {
      const [num, setNum] = React.useState("");
      const [q, setQ] = React.useState("");
      const [, refresh] = React.useState(0);
      React.useEffect(() => { const f = () => refresh((n) => n + 1); window.addEventListener("storage", f); return () => window.removeEventListener("storage", f); }, []);
      const found = q.length < 8 ? [] : leer("cym_orders", INITIAL_ORDERS).filter((o) => [o.customer?.dniRuc, o.customer?.phone].some((x) => (x || "").replace(/\D/g, "") === q));
      return (
        <div className="min-h-screen bg-[#F8F9FA] p-4 flex justify-center items-start">
          <div className="w-full max-w-xl bg-white rounded-3xl border border-zinc-200 p-6 space-y-4 mt-6">
            <div className="flex justify-center"><CyMLogo /></div>
            <h1 className="text-xl font-black text-center">Ve el estado de tu reparación</h1>
            <p className="text-sm text-center text-zinc-500">Ingrese su DNI o número de teléfono</p>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setQ(num.replace(/\D/g, "")); }}>
              <input required inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value)} placeholder="DNI, RUC o celular" className="flex-1 min-w-0 px-4 py-3 rounded-2xl border border-zinc-300" />
              <button className="px-5 rounded-2xl bg-[#EE2B2B] text-white font-bold">Consultar</button>
            </form>
            {q && !found.length && <p className="text-sm text-center text-amber-700">No encontramos reparaciones con ese número.</p>}
            {found.map((o) => {
              const steps = o.flowType === "GARANTIA" ? GARANTIA_STATUSES : SERVICIO_STATUSES;
              const at = steps.findIndex((x) => x.code === o.status);
              const name = (x) => x.label.replace(/^\d+\.\s*/, "");
              return (
                <div key={o.id} className="rounded-2xl border border-zinc-200 p-4 space-y-3">
                  <div className="font-bold">{o.id}: {o.device.brand} {o.device.model}</div>
                  <div className="rounded-xl bg-[#00A8E8] text-white p-3">
                    <div className="text-xs">Último avance</div>
                    <div className="text-xl font-black">{steps[at] ? name(steps[at]) : o.status}</div>
                  </div>
                  <ol>
                    {steps.map((x, i) => (
                      <li key={x.code} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <span className={"w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold " + (i <= at ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-500")}>{i <= at ? "✓" : i + 1}</span>
                          {i < steps.length - 1 && <span className={"w-0.5 h-6 " + (i < at ? "bg-emerald-600" : "bg-zinc-200")}></span>}
                        </div>
                        <div className={"text-sm pt-1 " + (i === at ? "font-black" : i < at ? "" : "text-zinc-400")}>{name(x)}{i > at ? " (pendiente)" : ""}</div>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    function generateWhatsAppLink(order) {
      const cleanPhone = (order.customer?.phone || "").replace(/\D/g, "");
      const peruPhone = cleanPhone.startsWith("51") ? cleanPhone : `51${cleanPhone}`;
      const { total, balance } = calculateOrderTotal(order);
      const statusLabel = ALL_STATUSES_MAP[order.status]?.label || order.status;

      let body = `Hola *${order.customer.name}*, te saludamos de *CyM Computadoras e Ingeniería SAC* (Av. España 2642 - Trujillo).\n\n`;
      body += `Tu orden *#${order.id}* (${order.device.brand} ${order.device.model}) se encuentra en estado: *${statusLabel}*.\n`;

      if (order.status === "EN_DIAGNOSTICO" && total > 0) {
        body += `\n📋 *Diagnóstico:* ${order.diagnosis || "Pendiente de detalle"}\n`;
        body += `💰 *Presupuesto estimado:* S/ ${total.toFixed(2)}\n`;
        body += `\nPor favor respóndenos *APROBAR* para proceder con la reparación o *RECHAZAR* para coordinar el recojo.`;
      } else if (order.status === "LISTO_PARA_ENTREGA" || order.status === "LISTO_ENTREGA_GARANTIA") {
        body += `\n✅ ¡Tu equipo ya está listo para recojo en tienda!\n`;
        body += `💳 *Saldo a cancelar:* S/ ${balance.toFixed(2)}\n`;
        body += `🕒 Horario: Lun-Vie 9:30am-1:30pm y 4:00pm-8:00pm | Sáb 9:30am-1:30pm.`;
      } else if (order.status === "ENVIADO_A_STA") {
        body += `\n📦 Tu equipo ha sido derivado al Servicio Técnico Autorizado (STA) de la marca. Te avisaremos apenas retorne a tienda.`;
      } else {
        body += `\nPuedes consultar el estado de tu equipo con tu código *${order.id}*.`;
      }

      body += `\n\n🔎 *Consulta el avance de tu equipo aquí:*\n${linkSeguimiento()}\nIngresa con tu DNI/RUC o celular.`;

      return `https://wa.me/${peruPhone}?text=${encodeURIComponent(body)}`;
    }

    const CyMLogo = ({ compact = false }) => (
      <div className="flex items-center gap-2.5 select-none">
        <svg
          viewBox="0 0 110 85"
          className={compact ? "w-9 h-7 shrink-0" : "w-12 h-9 shrink-0"}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M38 14L15 20C10 21.5 8 25.5 9.5 30.5L17 58C18.5 63 22.5 65 27.5 63.5L56 56"
            stroke="#EE2B2B"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M42 13L82 4C87.5 2.8 91.5 6.2 92.8 11.5L99.5 40C100.8 45.2 97.5 49.5 92.2 50.8L60 57.5"
            stroke="#00A8E8"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 76L94 62C98 61.2 100 64.5 97 67L72 78"
            stroke="#EE2B2B"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M44 35L66 24L57 47L53 39L44 35Z"
            fill="#EE2B2B"
          />
        </svg>
        <div className="leading-none">
          <div className="flex items-baseline gap-0.5">
            <span
              className={`${
                compact ? "text-xl" : "text-2xl"
              } font-black italic tracking-tight text-[#EE2B2B] drop-shadow-[1.5px_1px_0px_#00A8E8]`}
            >
              CyM
            </span>
          </div>
          {!compact && (
            <div className="text-[9.5px] font-extrabold tracking-wider text-[#EE2B2B] uppercase mt-0.5 leading-tight">
              COMPUTADORAS
              <br />E INGENIERÍA
            </div>
          )}
        </div>
      </div>
    );

    const LoginScreen = ({ users, onLogin }) => {
      const [username, setUsername] = useState("");
      const [password, setPassword] = useState("");
      const [error, setError] = useState("");

      const handleSubmit = async (e) => {
        e.preventDefault();
        const nombre = username.trim().toLowerCase();
        const { error: fallo } = await supabase.auth.signInWithPassword({ email: `${nombre}@cym.test`, password });
        const found = users.find((u) => u.username.toLowerCase() === nombre);
        if (fallo || !found) {
          setError("Usuario o contraseña incorrectos. Verifica tus credenciales.");
          return;
        }
        if (found.status === "Inactivo") {
          setError("Esta cuenta se encuentra Inactiva. Contacta al Super Admin Oswaldo Rosas.");
          return;
        }
        setError("");
        onLogin(found);
      };

      return (
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] border border-zinc-200/70 p-7 sm:p-9">
            <div className="flex flex-col items-center text-center mb-7">
              <CyMLogo />
              <p className="text-xs font-medium text-zinc-500 mt-3.5">
                Sistema de Gestión de Taller, Garantías (RMA) y Caja
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Usuario
                </label>
                <div className="relative">
                  <Icon name="User" className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ingresa tu usuario"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F8F9FA] border border-zinc-200/70 focus:bg-white focus:border-[#00A8E8] focus:ring-4 focus:ring-[#00A8E8]/10 outline-none text-sm transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <Icon name="KeyRound" className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#F8F9FA] border border-zinc-200/70 focus:bg-white focus:border-[#00A8E8] focus:ring-4 focus:ring-[#00A8E8]/10 outline-none text-sm transition"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <Icon name="AlertTriangle" className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#EE2B2B] hover:bg-[#d62222] text-white font-semibold text-sm shadow-lg shadow-red-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Iniciar Sesión</span>
                <Icon name="ArrowRight" className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      );
    };

    const TicketModal = ({ order, onClose }) => {
      const { total, advance, balance } = calculateOrderTotal(order);

      return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-zinc-200 overflow-hidden my-6">
            <div className="px-6 py-4 bg-[#F8F9FA] border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="QrCode" className="w-4 h-4 text-[#EE2B2B]" />
                <h3 className="text-sm font-bold text-zinc-900">
                  Comprobante de Recepción — #{order.id}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Icon name="Printer" className="w-3.5 h-3.5" />
                  Imprimir
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-xl hover:bg-zinc-200 text-zinc-500 cursor-pointer"
                >
                  <Icon name="X" className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5 text-xs text-zinc-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
                <div>
                  <CyMLogo />
                  <p className="text-[11px] text-zinc-500 mt-2">
                    Av. España 2642 - Trujillo | WhatsApp: 959 378 700
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Lun-Vie 9:30am-1:30pm y 4:00pm-8:00pm | Sáb 9:30am-1:30pm
                  </p>
                </div>
                <div className="text-left sm:text-right bg-[#F8F9FA] p-3.5 rounded-2xl border border-zinc-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Orden de Servicio
                  </div>
                  <div className="text-lg font-black text-[#EE2B2B] font-mono">
                    {order.id}
                  </div>
                  <div className="text-[11px] text-zinc-500">{order.createdAt}</div>
                  <div className="mt-1 inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-white border border-zinc-200">
                    {order.flowType === "GARANTIA" ? "GARANTÍA (RMA)" : "SERVICIO TÉCNICO"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200/70 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-zinc-400">
                    1. Datos del Cliente
                  </div>
                  <div className="font-bold text-zinc-900">{order.customer.name}</div>
                  <div>DNI / RUC: {order.customer.dniRuc}</div>
                  <div>WhatsApp: +51 {order.customer.phone}</div>
                  {order.customer.email && <div>Correo: {order.customer.email}</div>}
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200/70 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-zinc-400">
                    2. Identificación del Equipo
                  </div>
                  <div className="font-bold text-zinc-900">
                    {order.device.category} — {order.device.brand} {order.device.model}
                  </div>
                  <div>N° Serie / IMEI: {order.device.serial || "No registrado"}</div>
                  <div>Técnico asignado: {order.technicianName}</div>
                  {order.docCompra && <div>Doc. Compra: {order.docCompra}</div>}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200/70 space-y-2">
                <div>
                  <span className="font-bold text-zinc-700">Accesorios dejados: </span>
                  {order.accessories?.length ? order.accessories.join(", ") : "Ninguno"}
                </div>
                <div>
                  <span className="font-bold text-zinc-700">Estado físico inicial: </span>
                  {order.physicalState?.length ? order.physicalState.join(", ") : "Buen estado"}
                </div>
                <div className="pt-1 border-t border-zinc-200">
                  <span className="font-bold text-zinc-700">Falla reportada: </span>
                  {order.reportedIssue}
                </div>
              </div>

              {total > 0 && (
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900 text-white">
                  <div>
                    <div className="text-[10px] text-zinc-400 uppercase font-bold">
                      Presupuesto / Liquidación
                    </div>
                    <div className="text-xs text-zinc-300">
                      Total: S/ {total.toFixed(2)} · Adelanto: S/ {advance.toFixed(2)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-zinc-400 uppercase">Saldo</div>
                    <div className="text-base font-black text-emerald-400">
                      S/ {balance.toFixed(2)}
                    </div>
                  </div>
                </div>
              )}

              <div className="text-[10px] text-zinc-500 space-y-1 border-t border-zinc-200 pt-3 leading-relaxed">
                <div className="font-bold text-zinc-700 uppercase">
                  Condiciones Generales de Recepción:
                </div>
                <p>
                  1. <strong>Respaldo de información:</strong> CyM Computadoras no se responsabiliza por pérdida de datos o archivos; el cliente declara haber realizado su copia de seguridad.
                </p>
                <p>
                  2. <strong>Diagnóstico y aprobación:</strong> Todo presupuesto o resolución de garantía será notificado al WhatsApp registrado antes de proceder.
                </p>
                <p>
                  3. <strong>Garantía (RMA):</strong> Sujeta a evaluación técnica. Daños físicos, humedad, manipulación externa o software no aplican a garantía.
                </p>
                <p>
                  4. <strong>Plazo de recojo:</strong> Pasados 30 días desde el aviso de entrega se cobrará almacenaje; pasados 90 días la empresa no asume responsabilidad por el bien.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 items-end text-center">
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 rounded-xl border-2 border-zinc-900 p-1.5 flex items-center justify-center bg-white">
                    <Icon name="QrCode" className="w-16 h-16 text-zinc-900" />
                  </div>
                  <span className="text-[10px] font-bold text-zinc-500 mt-1">
                    QR Seguimiento
                  </span>
                </div>
                <div className="pt-8">
                  <div className="border-t border-zinc-400 pt-1 text-[10px] font-semibold">
                    Firma del Cliente
                  </div>
                  <div className="text-[10px] text-zinc-400">DNI: {order.customer.dniRuc}</div>
                </div>
                <div className="pt-8">
                  <div className="border-t border-zinc-400 pt-1 text-[10px] font-semibold">
                    Recepción CyM
                  </div>
                  <div className="text-[10px] text-zinc-400">{order.technicianName}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    };

    const OrderDetailModal = ({
      order,
      currentUser,
      technicians,
      decolectaToken,
      onClose,
      onUpdateOrder,
      onDeleteOrder,
      onOpenTicket,
      onNotify
    }) => {
      const [status, setStatus] = useState(order.status);
      const [flowType, setFlowType] = useState(order.flowType);
      const [diagnosis, setDiagnosis] = useState(order.diagnosis || "");
      const [billingRule, setBillingRule] = useState(order.billingRule || "SERVICIO_APROBADO");
      const [items, setItems] = useState(order.items || []);
      const [technicianId, setTechnicianId] = useState(order.technicianId);
      const [newDesc, setNewDesc] = useState("");
      const [newPrice, setNewPrice] = useState("");
      const [photos, setPhotos] = useState(order.photos || []);
      const [lightboxPhoto, setLightboxPhoto] = useState(null);

      const [isEditingInfo, setIsEditingInfo] = useState(false);
      const [customerName, setCustomerName] = useState(order.customer.name || "");
      const [dniRuc, setDniRuc] = useState(order.customer.dniRuc || "");
      const [isLookingUpDoc, setIsLookingUpDoc] = useState(false);
      const [phone, setPhone] = useState(order.customer.phone || "");
      const [email, setEmail] = useState(order.customer.email || "");
      const [category, setCategory] = useState(order.device.category || "Laptops");
      const [brand, setBrand] = useState(order.device.brand || "");
      const [model, setModel] = useState(order.device.model || "");
      const [serial, setSerial] = useState(order.device.serial || "");
      const [devicePassword, setDevicePassword] = useState(order.device.password || "");
      const [reportedIssue, setReportedIssue] = useState(order.reportedIssue || "");
      const [accessories, setAccessories] = useState(order.accessories || []);
      const [physicalState, setPhysicalState] = useState(order.physicalState || []);
      const [nowMs, setNowMs] = useState(() => Date.now());
      const [confirmDelete, setConfirmDelete] = useState(false);
      const [pendingStatus, setPendingStatus] = useState(null);

      useEffect(() => {
        const timer = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(timer);
      }, []);

      const FIVE_MINUTES_MS = 5 * 60 * 1000;
      const createdAtMs = order.createdTimestamp || 0;
      const remainingMs = Math.max(0, FIVE_MINUTES_MS - (nowMs - createdAtMs));
      const isWithinFiveMinWindow = remainingMs > 0;
      const remainingMinutes = Math.floor(remainingMs / 60000);
      const remainingSeconds = Math.floor((remainingMs % 60000) / 1000);
      const formattedCountdown = `${String(remainingMinutes).padStart(2, "0")}:${String(
        remainingSeconds
      ).padStart(2, "0")}`;

      const isSuperAdmin = currentUser.role === "SUPER_ADMIN";
      const isOwnerTech = currentUser.id === order.technicianId;
      const isCreatorTech = currentUser.id === (order.createdById || order.technicianId);
      const isDelivered = order.status === "ENTREGADO";
      const isReadOnly = isDelivered || (!isSuperAdmin && !isOwnerTech);
      const canEditReceptionData =
        !isDelivered && (isSuperAdmin || (isCreatorTech && isWithinFiveMinWindow));
      const canDeleteOrder =
        !isDelivered && (isSuperAdmin || (isCreatorTech && isWithinFiveMinWindow));

      useEffect(() => {
        if (!canEditReceptionData && isEditingInfo) {
          setIsEditingInfo(false);
        }
      }, [canEditReceptionData, isEditingInfo]);

      const availableStatuses =
        flowType === "GARANTIA" ? GARANTIA_STATUSES : SERVICIO_STATUSES;

      const currentSavedStatusIndex = availableStatuses.findIndex(
        (st) => st.code === order.status
      );

      const handleStatusSelectChange = (nextStatus) => {
        if (nextStatus === order.status) {
          setStatus(nextStatus);
          setPendingStatus(null);
          return;
        }
        if (isSuperAdmin) {
          setStatus(nextStatus);
          return;
        }
        const nextIdx = availableStatuses.findIndex((st) => st.code === nextStatus);
        if (currentSavedStatusIndex !== -1 && nextIdx < currentSavedStatusIndex) {
          onNotify?.("No puedes retroceder a un estado anterior.", "warning");
          return;
        }
        setPendingStatus(nextStatus);
      };

      const confirmTechnicianStatusAdvance = () => {
        if (!pendingStatus) return;
        setStatus(pendingStatus);
        onNotify?.(
          `Avance confirmado a "${ALL_STATUSES_MAP[pendingStatus]?.label}". Guarda los cambios para aplicarlo.`,
          "info"
        );
        setPendingStatus(null);
      };

      const assignedTechObj =
        technicians.find((t) => t.id === technicianId) || {
          id: order.technicianId,
          name: order.technicianName
        };

      const toggleEditArray = (list, setList, value) => {
        if (isReadOnly) return;
        setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
      };

      const handleModalDocLookup = async () => {
        if (isReadOnly) return;
        setIsLookingUpDoc(true);
        try {
          const result = await lookupPeruDocument(dniRuc, decolectaToken);
          setCustomerName(result.name);
          onNotify?.(`Datos obtenidos (${result.source}): ${result.name}`, "success");
        } catch (err) {
          onNotify?.(err.message, "warning");
        } finally {
          setIsLookingUpDoc(false);
        }
      };

      const handleUploadPhotos = async (e) => {
        if (isReadOnly) return;
        const added = await readFilesAsDataUrls(e.target.files);
        if (added.length > 0) {
          setPhotos((prev) => [...prev, ...added]);
          onNotify?.(`Se adjuntaron ${added.length} foto(s) a la orden.`, "info");
        }
        e.target.value = "";
      };

      const handleRemovePhoto = (photoId) => {
        if (isReadOnly) return;
        setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      };

      const previewOrder = {
        ...order,
        flowType,
        customer: {
          name: customerName.trim() || order.customer.name,
          dniRuc: dniRuc.trim(),
          phone: phone.trim(),
          email: email.trim()
        },
        device: {
          category,
          brand: brand.trim(),
          model: model.trim(),
          serial: serial.trim(),
          password: devicePassword.trim()
        },
        reportedIssue: reportedIssue.trim(),
        accessories,
        physicalState,
        status,
        diagnosis,
        billingRule,
        items,
        photos,
        technicianId: assignedTechObj.id,
        technicianName: assignedTechObj.name
      };

      const totals = calculateOrderTotal(previewOrder);

      const handleAddItem = () => {
        if (isReadOnly || !newDesc.trim() || !newPrice) return;
        setItems((prev) => [
          ...prev,
          { id: `it-${Date.now()}`, desc: newDesc.trim(), price: Number(newPrice) }
        ]);
        setNewDesc("");
        setNewPrice("");
      };

      const handleRemoveItem = (id) => {
        if (isReadOnly) return;
        setItems((prev) => prev.filter((i) => i.id !== id));
      };

      const handleDeriveToService = () => {
        if (isReadOnly) return;
        setFlowType("SERVICIO");
        setStatus("EN_DIAGNOSTICO");
        setBillingRule("SERVICIO_APROBADO");
      };

      const handleSave = () => {
        if (isReadOnly) return;
        const changes = [];
        if (order.status !== status) {
          changes.push(
            `Estado: ${ALL_STATUSES_MAP[order.status]?.label || order.status} → ${
              ALL_STATUSES_MAP[status]?.label || status
            }`
          );
        }
        if (order.flowType !== flowType) {
          changes.push(`Flujo cambiado a ${flowType === "GARANTIA" ? "Garantía RMA" : "Servicio Técnico"}`);
        }
        if (order.technicianId !== assignedTechObj.id) {
          changes.push(`Reasignado a ${assignedTechObj.name}`);
        }
        if ((order.diagnosis || "") !== diagnosis) {
          changes.push("Diagnóstico técnico actualizado");
        }
        if ((order.items || []).length !== items.length) {
          changes.push(`Repuestos/servicios actualizados (${items.length} ítem(s))`);
        }
        if (
          order.customer.name !== previewOrder.customer.name ||
          order.customer.phone !== previewOrder.customer.phone ||
          order.customer.dniRuc !== previewOrder.customer.dniRuc ||
          order.device.model !== previewOrder.device.model ||
          order.device.brand !== previewOrder.device.brand
        ) {
          changes.push("Datos del cliente o equipo editados");
        }
        if ((order.photos || []).length !== photos.length) {
          changes.push(`Evidencia fotográfica actualizada (${photos.length} foto(s))`);
        }

        const newHistoryEntry = {
          id: `hist-${Date.now()}`,
          date: getCurrentTimestamp(),
          user: currentUser.name,
          role: currentUser.roleLabel,
          action:
            changes.length > 0
              ? changes.join(" · ")
              : "Revisión y guardado de ficha sin cambios mayores."
        };

        onUpdateOrder({
          ...previewOrder,
          history: [newHistoryEntry, ...(order.history || [])]
        });
        onClose();
      };

      return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-[#F8F9FA] rounded-3xl max-w-4xl w-full shadow-2xl border border-zinc-200 overflow-hidden my-6">
            <div className="px-6 py-4 bg-white border-b border-zinc-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    flowType === "GARANTIA"
                      ? "bg-sky-50 text-[#00A8E8]"
                      : "bg-red-50 text-[#EE2B2B]"
                  }`}
                >
                  <Icon name={flowType === "GARANTIA" ? "ShieldCheck" : "Wrench"} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-black text-zinc-900 font-mono">
                      {order.id}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        ALL_STATUSES_MAP[status]?.color || "bg-zinc-100 text-zinc-700"
                      }`}
                    >
                      {ALL_STATUSES_MAP[status]?.label || status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 truncate">
                    {previewOrder.device.category} · {previewOrder.device.brand}{" "}
                    {previewOrder.device.model} · {previewOrder.customer.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenTicket(previewOrder)}
                  className="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Icon name="QrCode" className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Ticket QR</span>
                </button>
                <a
                  href={generateWhatsAppLink(previewOrder)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Icon name="MessageCircle" className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">WhatsApp</span>
                </a>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-zinc-100 text-zinc-500 cursor-pointer"
                >
                  <Icon name="X" className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              {isReadOnly && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2.5">
                  <Icon name="Eye" className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>
                    {isDelivered
                      ? "Esta orden ya fue ENTREGADA y cerrada. Los campos están bloqueados."
                      : `Modo solo lectura: esta orden pertenece a ${order.technicianName}. Solo el técnico asignado o el Super Admin pueden editarla.`}
                  </span>
                </div>
              )}

              <div className="bg-white p-5 rounded-2xl border border-zinc-200/70 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-zinc-900">
                        Datos del Cliente y Equipo
                      </h4>
                      {!isSuperAdmin && isCreatorTech && !isDelivered && (
                        isWithinFiveMinWindow ? (
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1 font-mono">
                            <Icon name="Clock" className="w-3 h-3" />
                            Edición/borrado disponible: {formattedCountdown}
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-500 border border-zinc-200 inline-flex items-center gap-1">
                            <Icon name="Lock" className="w-3 h-3" />
                            Tiempo de edición expirado (&gt;5 min)
                          </span>
                        )
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {isEditingInfo
                        ? "Modifica los campos necesarios y haz clic en Guardar Cambios al final."
                        : "Información registrada en recepción"}
                    </p>
                  </div>
                  {canEditReceptionData && (
                    <button
                      type="button"
                      onClick={() => setIsEditingInfo(!isEditingInfo)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto ${
                        isEditingInfo
                          ? "bg-zinc-900 text-white"
                          : "bg-[#F8F9FA] hover:bg-zinc-200/70 text-zinc-800 border border-zinc-200"
                      }`}
                    >
                      <Icon name="Pencil" className="w-3.5 h-3.5" />
                      <span>{isEditingInfo ? "Vista resumen" : "Editar datos"}</span>
                    </button>
                  )}
                </div>

                {isEditingInfo && canEditReceptionData ? (
                  <div className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          DNI / RUC
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={dniRuc}
                            onChange={(e) => setDniRuc(e.target.value)}
                            maxLength={11}
                            className="flex-1 px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                          />
                          <button
                            type="button"
                            onClick={handleModalDocLookup}
                            disabled={isLookingUpDoc}
                            className="px-2.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Icon name="Search" className="w-3 h-3" />
                            {isLookingUpDoc ? "..." : "Consultar"}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Cliente / Razón Social
                        </label>
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          WhatsApp / Celular
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Correo Electrónico
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-100">
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Categoría
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold outline-none focus:bg-white focus:border-[#00A8E8]"
                        >
                          {DEVICE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Marca
                        </label>
                        <input
                          type="text"
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Modelo
                        </label>
                        <input
                          type="text"
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          N° Serie (S/N)
                        </label>
                        <input
                          type="text"
                          value={serial}
                          onChange={(e) => setSerial(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Clave / Patrón
                        </label>
                        <input
                          type="text"
                          value={devicePassword}
                          onChange={(e) => setDevicePassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <span className="block text-[11px] font-semibold text-zinc-600 mb-1.5">
                          Accesorios dejados
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {ACCESSORIES_LIST.map((acc) => {
                            const active = accessories.includes(acc);
                            return (
                              <button
                                type="button"
                                key={acc}
                                onClick={() => toggleEditArray(accessories, setAccessories, acc)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                                  active
                                    ? "bg-zinc-900 text-white border-zinc-900"
                                    : "bg-[#F8F9FA] text-zinc-600 border-zinc-200"
                                }`}
                              >
                                {acc}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <span className="block text-[11px] font-semibold text-zinc-600 mb-1.5">
                          Estado físico
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {PHYSICAL_STATES_LIST.map((st) => {
                            const active = physicalState.includes(st);
                            return (
                              <button
                                type="button"
                                key={st}
                                onClick={() => toggleEditArray(physicalState, setPhysicalState, st)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                                  active
                                    ? "bg-[#00A8E8] text-white border-[#00A8E8]"
                                    : "bg-[#F8F9FA] text-zinc-600 border-zinc-200"
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                        Falla reportada
                      </label>
                      <textarea
                        rows={2}
                        value={reportedIssue}
                        onChange={(e) => setReportedIssue(e.target.value)}
                        className="w-full p-3 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-[#F8F9FA] space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Cliente
                      </div>
                      <div className="text-sm font-bold text-zinc-900">
                        {previewOrder.customer.name}
                      </div>
                      <div className="text-zinc-600">DNI / RUC: {previewOrder.customer.dniRuc}</div>
                      <div className="text-zinc-600">WhatsApp: +51 {previewOrder.customer.phone}</div>
                      {previewOrder.customer.email && (
                        <div className="text-zinc-600">Correo: {previewOrder.customer.email}</div>
                      )}
                      {order.docCompra && (
                        <div className="pt-1 text-[#00A8E8] font-semibold">
                          Doc. Compra Garantía: {order.docCompra} ({order.fechaCompra || "Vigente"})
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F8F9FA] space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Equipo y Recepción
                      </div>
                      <div className="text-sm font-bold text-zinc-900">
                        {previewOrder.device.category} — {previewOrder.device.brand}{" "}
                        {previewOrder.device.model}
                      </div>
                      <div className="text-zinc-600">
                        Serie / IMEI:{" "}
                        <span className="font-mono">{previewOrder.device.serial || "—"}</span> · Clave:{" "}
                        <span className="font-semibold text-zinc-800">
                          {previewOrder.device.password || "Sin clave"}
                        </span>
                      </div>
                      <div className="text-zinc-600">
                        Accesorios: {previewOrder.accessories.join(", ") || "Ninguno"} · Físico:{" "}
                        {previewOrder.physicalState.join(", ") || "—"}
                      </div>
                      <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/70 text-amber-900 mt-1">
                        <strong>Falla reportada:</strong> {previewOrder.reportedIssue}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-zinc-200/70 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-zinc-900">
                      Flujo y Estado de Taller
                    </h4>
                    {flowType === "GARANTIA" && !isReadOnly && (
                      <button
                        type="button"
                        onClick={handleDeriveToService}
                        className="text-[11px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Icon name="RefreshCw" className="w-3 h-3" />
                        Derivar a Servicio Técnico
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                      Estado actual ({flowType === "GARANTIA" ? "Garantía RMA" : "Servicio Técnico"})
                    </label>
                    <select
                      disabled={isReadOnly}
                      value={status}
                      onChange={(e) => handleStatusSelectChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold outline-none focus:bg-white focus:border-[#00A8E8] disabled:opacity-60"
                    >
                      {availableStatuses.map((st, idx) => {
                        const isBackwardForTech =
                          !isSuperAdmin &&
                          currentSavedStatusIndex !== -1 &&
                          idx < currentSavedStatusIndex;
                        return (
                          <option
                            key={st.code}
                            value={st.code}
                            disabled={isBackwardForTech}
                          >
                            {st.label}
                            {isBackwardForTech ? " (Bloqueado)" : ""}
                          </option>
                        );
                      })}
                    </select>
                    {!isSuperAdmin && !isReadOnly && (
                      <p className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1">
                        <Icon name="Lock" className="w-3 h-3 text-zinc-400" />
                        Solo puedes avanzar hacia adelante; una vez confirmado no podrás retroceder.
                      </p>
                    )}

                    {pendingStatus && !isSuperAdmin && (
                      <div className="mt-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-300 space-y-2">
                        <div className="text-[11px] text-amber-950 font-semibold leading-snug">
                          ¿Confirmas avanzar el estado a{" "}
                          <span className="font-black underline">
                            {ALL_STATUSES_MAP[pendingStatus]?.label}
                          </span>
                          ? Después ya no podrás retroceder a estados anteriores.
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={confirmTechnicianStatusAdvance}
                            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Confirmar avance
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingStatus(null)}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200 text-[11px] font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                      Técnico Asignado
                    </label>
                    <select
                      disabled={!isSuperAdmin || isDelivered}
                      value={technicianId}
                      onChange={(e) => setTechnicianId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold outline-none focus:bg-white focus:border-[#00A8E8] disabled:opacity-60"
                    >
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                      Diagnóstico Técnico / Informe
                    </label>
                    <textarea
                      disabled={isReadOnly}
                      rows={3}
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="Registra la causa de la falla, pruebas realizadas y recomendaciones..."
                      className="w-full p-3 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8] disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-zinc-200/70 shadow-sm space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-zinc-900">
                      Repuestos, Mano de Obra y Liquidación
                    </h4>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                        Regla de Cobro Aplicable (CyM)
                      </label>
                      <select
                        disabled={isReadOnly}
                        value={billingRule}
                        onChange={(e) => setBillingRule(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-medium outline-none focus:bg-white focus:border-[#00A8E8] disabled:opacity-60"
                      >
                        {BILLING_RULES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {items.length === 0 ? (
                        <p className="text-xs text-zinc-400 italic py-2">
                          Sin repuestos ni servicios adicionales agregados.
                        </p>
                      ) : (
                        items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200/60 text-xs"
                          >
                            <span className="text-zinc-800 font-medium truncate">
                              {item.desc}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-bold text-zinc-900">
                                S/ {Number(item.price).toFixed(2)}
                              </span>
                              {!isReadOnly && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="text-zinc-400 hover:text-[#EE2B2B] cursor-pointer"
                                >
                                  <Icon name="Trash2" className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {!isReadOnly && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newDesc}
                          onChange={(e) => setNewDesc(e.target.value)}
                          placeholder="Servicio o repuesto..."
                          className="flex-1 px-3 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                        <input
                          type="number"
                          min="0"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          placeholder="S/"
                          className="w-20 px-2.5 py-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                        />
                        <button
                          type="button"
                          onClick={handleAddItem}
                          className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer"
                        >
                          <Icon name="Plus" className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-900 text-white space-y-1">
                    <div className="text-[10px] text-zinc-400">{totals.note}</div>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-zinc-300">
                        Total: S/ {totals.total.toFixed(2)} · Adelanto: S/ {totals.advance.toFixed(2)}
                      </span>
                      <span className="text-base font-black text-emerald-400">
                        Saldo: S/ {totals.balance.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-zinc-200/70 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">
                      Evidencia Fotográfica y Capturas ({photos.length})
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Fotos de recepción, estado físico, capturas de diagnóstico o comprobantes.
                    </p>
                  </div>
                  {!isReadOnly && (
                    <label className="px-3.5 py-2 rounded-xl bg-[#00A8E8] hover:bg-[#0092ca] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition">
                      <Icon name="Camera" className="w-3.5 h-3.5" />
                      <span>Adjuntar Fotos</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleUploadPhotos}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {photos.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-[#F8F9FA] border border-dashed border-zinc-300 text-center text-xs text-zinc-400">
                    No hay fotos adjuntas en este pedido todavía.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative rounded-2xl overflow-hidden border border-zinc-200 bg-[#F8F9FA] aspect-square"
                      >
                        <img
                          src={photo.url}
                          alt={photo.name}
                          onClick={() => setLightboxPhoto(photo)}
                          className="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2 text-[10px] text-white truncate">
                          {photo.addedAt}
                        </div>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(photo.id)}
                            className="absolute top-2 right-2 p-1.5 rounded-xl bg-black/65 hover:bg-[#EE2B2B] text-white transition cursor-pointer"
                            title="Eliminar foto"
                          >
                            <Icon name="Trash2" className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-5 rounded-2xl border border-zinc-200/70 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <Icon name="History" className="w-4 h-4 text-zinc-700" />
                  <h4 className="text-sm font-bold text-zinc-900">
                    Historial de Modificaciones del Pedido ({(order.history || []).length})
                  </h4>
                </div>

                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {(order.history || []).length === 0 ? (
                    <p className="text-xs text-zinc-400 italic">
                      Sin registros de auditoría disponibles.
                    </p>
                  ) : (
                    (order.history || []).map((entry, idx) => (
                      <div
                        key={entry.id || idx}
                        className="p-3 rounded-2xl bg-[#F8F9FA] border border-zinc-200/60 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-zinc-900 flex items-center gap-2 flex-wrap">
                            <span>{entry.user}</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-zinc-200 text-zinc-600">
                              {entry.role}
                            </span>
                          </div>
                          <p className="text-zinc-600 leading-snug">{entry.action}</p>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-400 whitespace-nowrap shrink-0">
                          {entry.date}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {lightboxPhoto && (
              <div
                onClick={() => setLightboxPhoto(null)}
                className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
                >
                  <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-800 truncate">
                      {lightboxPhoto.name} · {lightboxPhoto.addedAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxPhoto(null)}
                      className="p-1.5 rounded-xl hover:bg-zinc-100 text-zinc-500 cursor-pointer"
                    >
                      <Icon name="X" className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="bg-zinc-950 flex items-center justify-center max-h-[75vh]">
                    <img
                      src={lightboxPhoto.url}
                      alt={lightboxPhoto.name}
                      className="max-h-[75vh] w-auto object-contain"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="px-6 py-4 bg-white border-t border-zinc-200 flex flex-wrap items-center justify-between gap-2.5">
              <div>
                {canDeleteOrder && (
                  !confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#EE2B2B] border border-red-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="Trash2" className="w-3.5 h-3.5" />
                      <span>
                        Eliminar Orden{!isSuperAdmin ? ` (${formattedCountdown})` : ""}
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteOrder?.(order.id);
                          onClose();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold cursor-pointer"
                      >
                        Confirmar borrado
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold cursor-pointer"
                >
                  {isReadOnly ? "Cerrar" : "Cancelar"}
                </button>
                {!isReadOnly && (
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-5 py-2.5 rounded-xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold shadow-md shadow-red-500/20 cursor-pointer"
                  >
                    Guardar Cambios
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    };

    const CreateTechnicianModal = ({ existingUsers, onClose, onCreate }) => {
      const [name, setName] = useState("");
      const [phone, setPhone] = useState("");
      const [username, setUsername] = useState("");
      const [password, setPassword] = useState("1234");
      const [branch, setBranch] = useState("Sucursal 1");
      const [specialty, setSpecialty] = useState("");
      const [error, setError] = useState("");

      const handleSubmit = (e) => {
        e.preventDefault();
        const cleanUser = username.trim().toLowerCase();
        if (existingUsers.some((u) => u.username.toLowerCase() === cleanUser)) {
          setError("Ese nombre de usuario ya existe. Elige otro.");
          return;
        }
        onCreate({
          id: `usr-${Date.now()}`,
          name: name.trim(),
          phone: phone.trim(),
          username: cleanUser,
          password: password.trim(),
          role: "TECNICO",
          roleLabel: "Técnico de Taller",
          branch,
          specialty: specialty.trim() || "Soporte Técnico General",
          status: "Disponible"
        });
        onClose();
      };

      return (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-zinc-200 overflow-hidden">
            <div className="px-6 py-4 bg-[#F8F9FA] border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="UserPlus" className="w-4 h-4 text-[#EE2B2B]" />
                <h3 className="text-sm font-bold text-zinc-900">Crear Nuevo Técnico</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-zinc-200 text-zinc-500 cursor-pointer"
              >
                <Icon name="X" className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Nombre Completo *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Marco Antonio Silva"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Teléfono / Contacto
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 948556677"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Usuario de Login *
                  </label>
                  <input
                    required
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej. marco"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Contraseña *
                  </label>
                  <input
                    required
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="1234"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
              </div>

              <BranchPicker value={branch} onChange={setBranch} />

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Especialidad
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Ej. Laptops, Celulares, Impresoras..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                />
              </div>

              {error && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold shadow-md shadow-red-500/20 cursor-pointer"
                >
                  Crear Técnico
                </button>
              </div>
            </form>
          </div>
        </div>
      );
    };

    const EditTechnicianModal = ({ tech, onClose, onSave }) => {
      const [name, setName] = useState(tech.name || "");
      const [phone, setPhone] = useState(tech.phone || "");
      const [specialty, setSpecialty] = useState(tech.specialty || "");
      const [branch, setBranch] = useState(tech.branch || "Sucursal 1");
      const [status, setStatus] = useState(tech.status || "Disponible");

      const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSave({
          ...tech,
          name: name.trim(),
          phone: phone.trim(),
          branch,
          specialty: specialty.trim(),
          status
        });
        onClose();
      };

      return (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-zinc-200 overflow-hidden">
            <div className="px-6 py-4 bg-[#F8F9FA] border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="Pencil" className="w-4 h-4 text-[#00A8E8]" />
                <h3 className="text-sm font-bold text-zinc-900">Editar Técnico</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-zinc-200 text-zinc-500 cursor-pointer"
              >
                <Icon name="X" className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nombre Completo *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Teléfono / Contacto
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 948112233"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Estado
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold outline-none focus:bg-white focus:border-[#00A8E8]"
                  >
                    {TECH_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <BranchPicker value={branch} onChange={setBranch} />

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Especialidad
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold shadow-md shadow-red-500/20 cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      );
    };

    function App() {
      const [users, setUsers] = useSaved("cym_users", INITIAL_USERS);
      const [currentUser, setCurrentUser] = useState(null);
      const [activeTab, setActiveTab] = useState("dashboard");
      const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

      const [orders, setOrders] = useSaved("cym_orders", INITIAL_ORDERS);
      const [cashMovements, setCashMovements] = useSaved("cym_cash", INITIAL_CASH_MOVEMENTS);

      const [searchQuery, setSearchQuery] = useState("");
      const [flowFilter, setFlowFilter] = useState("ALL");
      const [statusFilter, setStatusFilter] = useState("ALL");
      const [categoryFilter, setCategoryFilter] = useState("ALL");

      const [selectedOrder, setSelectedOrder] = useState(null);
      const [ticketOrder, setTicketOrder] = useState(null);
      const [showCreateTechModal, setShowCreateTechModal] = useState(false);
      const [editingTech, setEditingTech] = useState(null);
      const [expandedTechIds, setExpandedTechIds] = useState({});
      const [techSearchQuery, setTechSearchQuery] = useState("");
      const [techStatusFilter, setTechStatusFilter] = useState("ALL");
      const [decolectaToken, setDecolectaToken] = useState(() => {
        try {
          return localStorage.getItem("cym_decolecta_token") || "";
        } catch {
          return "";
        }
      });
      const [showTokenConfig, setShowTokenConfig] = useState(false);
      const [toast, setToast] = useState(null);

      const [formFlow, setFormFlow] = useState("SERVICIO");
      const [formDocCompra, setFormDocCompra] = useState("");
      const [formFechaCompra, setFormFechaCompra] = useState("");
      const [formName, setFormName] = useState("");
      const [formDni, setFormDni] = useState("");
      const [isLookingUpFormDni, setIsLookingUpFormDni] = useState(false);
      const [formPhone, setFormPhone] = useState("");
      const [formEmail, setFormEmail] = useState("");
      const [formCategory, setFormCategory] = useState("Laptops");
      const [formBrand, setFormBrand] = useState("");
      const [formModel, setFormModel] = useState("");
      const [formSerial, setFormSerial] = useState("");
      const [formPassword, setFormPassword] = useState("");
      const [formAccessories, setFormAccessories] = useState(["Cargador/Cable"]);
      const [formPhysical, setFormPhysical] = useState(["Buen estado"]);
      const [formIssue, setFormIssue] = useState("");
      const [formAdvance, setFormAdvance] = useState("");
      const [formTechId, setFormTechId] = useState("usr-jose");
      const [formPhotos, setFormPhotos] = useState([]);

      const [expenseConcept, setExpenseConcept] = useState("");
      const [expenseAmount, setExpenseAmount] = useState("");
      const [expenseMethod, setExpenseMethod] = useState("Efectivo");
      const [paymentMethodsByOrder, setPaymentMethodsByOrder] = useState({});

      const technicians = useMemo(
        () => users.filter((u) => u.role === "TECNICO"),
        [users]
      );

      const showToast = (msg, type = "success") => {
        setToast({ id: Date.now(), message: msg, type });
        setTimeout(() => setToast(null), 4000);
      };

      const handleSaveDecolectaToken = (newToken) => {
        setDecolectaToken(newToken);
        try {
          localStorage.setItem("cym_decolecta_token", newToken);
        } catch {}
      };

      const handleFormDniLookup = async (docValue) => {
        const clean = (docValue || formDni).replace(/\D/g, "");
        if (clean.length !== 8 && clean.length !== 11) {
          showToast("Ingresa un DNI de 8 dígitos o RUC de 11 dígitos.", "warning");
          return;
        }
        setIsLookingUpFormDni(true);
        try {
          const result = await lookupPeruDocument(clean, decolectaToken);
          setFormName(result.name);
          showToast(`Autocompletado (${result.source}): ${result.name}`, "success");
        } catch (err) {
          showToast(err.message, "warning");
        } finally {
          setIsLookingUpFormDni(false);
        }
      };

      // Rellena el nombre al completar el DNI (8) o RUC (11)
      useEffect(() => {
        const n = (formDni || "").replace(/\D/g, "");
        if (n.length !== 8 && n.length !== 11) return;
        const t = setTimeout(() => handleFormDniLookup(n), 600);
        return () => clearTimeout(t);
      }, [formDni]);

      const handleFormPhotosUpload = async (e) => {
        const added = await readFilesAsDataUrls(e.target.files);
        if (added.length > 0) {
          setFormPhotos((prev) => [...prev, ...added]);
          showToast(`Se adjuntaron ${added.length} foto(s) al ingreso.`, "info");
        }
        e.target.value = "";
      };

      if (!currentUser) {
        return (
          <LoginScreen
            users={users}
            onLogin={(user) => {
              setCurrentUser(user);
              setActiveTab("dashboard");
              if (user.role === "TECNICO") {
                setFormTechId(user.id);
              }
            }}
          />
        );
      }

      const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

      const activeInShopCount = orders.filter(
        (o) =>
          o.status !== "ENTREGADO" &&
          o.status !== "LISTO_PARA_ENTREGA" &&
          o.status !== "LISTO_ENTREGA_GARANTIA" &&
          o.status !== "CERRADO_NOTA_CREDITO"
      ).length;

      const readyToDeliverOrders = orders.filter(
        (o) => o.status === "LISTO_PARA_ENTREGA" || o.status === "LISTO_ENTREGA_GARANTIA"
      );

      const warrantyCount = orders.filter((o) => o.flowType === "GARANTIA").length;
      const serviceCount = orders.filter((o) => o.flowType === "SERVICIO").length;

      const totalIngresos = cashMovements
        .filter((m) => m.type === "INGRESO")
        .reduce((acc, m) => acc + Number(m.amount), 0);
      const totalEgresos = cashMovements
        .filter((m) => m.type === "EGRESO")
        .reduce((acc, m) => acc + Number(m.amount), 0);
      const netBalance = totalIngresos - totalEgresos;

      const filteredOrders = orders.filter((o) => {
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          o.id.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.dniRuc.toLowerCase().includes(q) ||
          o.customer.phone.includes(q) ||
          o.device.brand.toLowerCase().includes(q) ||
          o.device.model.toLowerCase().includes(q) ||
          o.technicianName.toLowerCase().includes(q);

        const matchesFlow = flowFilter === "ALL" || o.flowType === flowFilter;
        const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
        const matchesCategory =
          categoryFilter === "ALL" || o.device.category === categoryFilter;

        return matchesSearch && matchesFlow && matchesStatus && matchesCategory;
      });

      const handleUpdateOrder = (updated) => {
        setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        showToast(`Orden ${updated.id} actualizada correctamente.`);
      };

      const handleDeleteOrder = (orderId) => {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        setCashMovements((prev) => prev.filter((m) => m.orderId !== orderId));
        showToast(`Orden ${orderId} eliminada del sistema.`, "warning");
      };

      const handleCreateOrder = (e) => {
        e.preventDefault();
        const nextNum = 100 + orders.length + 1;
        const newId = `ORD-${String(nextNum).padStart(6, "0")}`;
        const assignedTechId = isSuperAdmin ? formTechId : currentUser.id;
        const techObj = users.find((u) => u.id === assignedTechId) || currentUser;

        const now = new Date();
        const createdTimestamp = now.getTime();
        const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
          2,
          "0"
        )}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(
          2,
          "0"
        )}:${String(now.getMinutes()).padStart(2, "0")}`;

        const newOrder = {
          id: newId,
          createdAt: formattedDate,
          createdTimestamp,
          createdById: currentUser.id,
          flowType: formFlow,
          status: formFlow === "GARANTIA" ? "INGRESADO_GARANTIA" : "INGRESADO",
          technicianId: techObj.id,
          technicianName: techObj.name,
          docCompra: formFlow === "GARANTIA" ? formDocCompra.trim() : "",
          fechaCompra: formFlow === "GARANTIA" ? formFechaCompra : "",
          customer: {
            name: formName.trim(),
            dniRuc: formDni.trim(),
            phone: formPhone.trim(),
            email: formEmail.trim()
          },
          device: {
            category: formCategory,
            brand: formBrand.trim(),
            model: formModel.trim(),
            serial: formSerial.trim(),
            password: formPassword.trim()
          },
          accessories: formAccessories,
          physicalState: formPhysical,
          reportedIssue: formIssue.trim(),
          diagnosis: "",
          billingRule:
            formFlow === "GARANTIA" ? "GARANTIA_VALIDA_STA" : "SERVICIO_APROBADO",
          items: [],
          advancePayment: Number(formAdvance || 0),
          photos: formPhotos,
          history: [
            {
              id: `hist-${Date.now()}`,
              date: formattedDate,
              user: currentUser.name,
              role: currentUser.roleLabel,
              action: `Orden registrada en recepción (${
                formFlow === "GARANTIA" ? "Garantía RMA" : "Servicio Técnico"
              }) y asignada a ${techObj.name}.`
            }
          ]
        };

        setOrders((prev) => [newOrder, ...prev]);

        if (Number(formAdvance) > 0) {
          setCashMovements((prev) => [
            {
              id: `MOV-${Date.now()}`,
              date: formattedDate,
              type: "INGRESO",
              concept: `Adelanto Orden #${newId} — ${newOrder.customer.name}`,
              orderId: newId,
              method: "Efectivo",
              amount: Number(formAdvance)
            },
            ...prev
          ]);
        }

        setFormName("");
        setFormDni("");
        setFormPhone("");
        setFormEmail("");
        setFormBrand("");
        setFormModel("");
        setFormSerial("");
        setFormPassword("");
        setFormIssue("");
        setFormAdvance("");
        setFormDocCompra("");
        setFormFechaCompra("");
        setFormPhotos([]);

        showToast(`Orden ${newId} registrada y asignada a ${techObj.name}.`, "success");
        setTicketOrder(newOrder);
        setActiveTab("ordenes");
      };

      const handleCreateTechnician = (newTech) => {
        setUsers((prev) => [...prev, newTech]);
        showToast(
          `Técnico ${newTech.name} creado. Ya puede iniciar sesión con "${newTech.username}".`,
          "success"
        );
      };

      const handleUpdateTechnician = (updatedTech) => {
        setUsers((prev) => prev.map((u) => (u.id === updatedTech.id ? updatedTech : u)));
        setOrders((prev) =>
          prev.map((o) =>
            o.technicianId === updatedTech.id ? { ...o, technicianName: updatedTech.name } : o
          )
        );
        showToast(`Datos del técnico ${updatedTech.name} actualizados.`, "info");
      };

      const handleChangeTechStatus = (techId, newStatus) => {
        setUsers((prev) =>
          prev.map((u) => (u.id === techId ? { ...u, status: newStatus } : u))
        );
        showToast("Estado del técnico actualizado.", "info");
      };

      const toggleExpandTech = (techId) => {
        setExpandedTechIds((prev) => ({ ...prev, [techId]: !prev[techId] }));
      };

      const handleCollectOrder = (order) => {
        const { balance } = calculateOrderTotal(order);
        const method = paymentMethodsByOrder[order.id] || "Efectivo";
        const now = new Date();
        const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
          2,
          "0"
        )}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(
          2,
          "0"
        )}:${String(now.getMinutes()).padStart(2, "0")}`;

        const deliveryHistory = {
          id: `hist-${Date.now()}`,
          date: formattedDate,
          user: currentUser.name,
          role: currentUser.roleLabel,
          action: `Liquidado en Caja (${
            balance > 0 ? `S/ ${balance.toFixed(2)} vía ${method}` : "S/ 0 Garantía"
          }) y marcado como Entregado.`
        };

        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  status: "ENTREGADO",
                  paidMethod: method,
                  paidAt: formattedDate,
                  history: [deliveryHistory, ...(o.history || [])]
                }
              : o
          )
        );

        if (balance > 0) {
          setCashMovements((prev) => [
            {
              id: `MOV-${Date.now()}`,
              date: formattedDate,
              type: "INGRESO",
              concept: `Cobro Orden #${order.id} — ${order.customer.name} (${order.device.brand} ${order.device.model})`,
              orderId: order.id,
              method,
              amount: balance
            },
            ...prev
          ]);
        }

        showToast(
          `Orden ${order.id} entregada y liquidada (${
            balance > 0 ? `S/ ${balance.toFixed(2)} vía ${method}` : "S/ 0 Garantía"
          }).`,
          "success"
        );
      };

      const handleAddExpense = (e) => {
        e.preventDefault();
        if (!expenseConcept.trim() || !expenseAmount) return;
        const now = new Date();
        const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
          2,
          "0"
        )}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(
          2,
          "0"
        )}:${String(now.getMinutes()).padStart(2, "0")}`;

        setCashMovements((prev) => [
          {
            id: `MOV-${Date.now()}`,
            date: formattedDate,
            type: "EGRESO",
            concept: expenseConcept.trim(),
            orderId: null,
            method: expenseMethod,
            amount: Number(expenseAmount)
          },
          ...prev
        ]);
        setExpenseConcept("");
        setExpenseAmount("");
        showToast("Egreso registrado en Caja.", "warning");
      };

      const toggleFormArray = (list, setList, value) => {
        setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
      };

      const navItems = [
        { id: "dashboard", label: "Dashboard", icon: "LayoutDashboard" },
        { id: "ordenes", label: "Órdenes", icon: "ClipboardList" },
        { id: "ingreso", label: "Registrar ingreso", icon: "PlusCircle" },
        { id: "tecnicos", label: "Técnicos", icon: "Users" },
        { id: "caja", label: "Caja", icon: "Wallet", restricted: !isSuperAdmin }
      ];

      const renderDashboard = () => (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-black text-zinc-900 tracking-tight">
                Hola, {currentUser.name}
              </h1>
              <p className="text-xs text-zinc-500 mt-0.5">
                Resumen operativo de taller, garantías (RMA) y caja — CyM Computadoras e Ingeniería SAC
              </p>
            </div>
            <button
              onClick={() => setActiveTab("ingreso")}
              className="px-4 py-2.5 rounded-2xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold shadow-lg shadow-red-500/20 flex items-center gap-2 self-start sm:self-auto cursor-pointer"
            >
              <Icon name="PlusCircle" className="w-4 h-4" />
              Nuevo Ingreso
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-500">En Taller</span>
                <div className="w-9 h-9 rounded-2xl bg-sky-50 text-[#00A8E8] flex items-center justify-center">
                  <Icon name="Wrench" className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-zinc-900">{activeInShopCount}</div>
                <p className="text-[11px] text-zinc-500 mt-1">Equipos en diagnóstico o reparación</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-500">Listos para Entregar</span>
                <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Icon name="CheckCircle2" className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-emerald-600">
                  {readyToDeliverOrders.length}
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">Pendientes de recojo en tienda</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-500">Servicio vs Garantías</span>
                <div className="w-9 h-9 rounded-2xl bg-red-50 text-[#EE2B2B] flex items-center justify-center">
                  <Icon name="ShieldCheck" className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-zinc-900">
                  {serviceCount}{" "}
                  <span className="text-base font-bold text-zinc-400">/ {warrantyCount}</span>
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">
                  {serviceCount} Servicio Técnico · {warrantyCount} Garantías RMA
                </p>
              </div>
            </div>

            <div className="bg-zinc-900 p-5 rounded-3xl text-white shadow-md flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400">
                  {isSuperAdmin ? "Balance Neto Caja" : "Mis Órdenes Activas"}
                </span>
                <div className="w-9 h-9 rounded-2xl bg-white/10 text-white flex items-center justify-center">
                  <Icon name={isSuperAdmin ? "Wallet" : "Clock"} className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                {isSuperAdmin ? (
                  <>
                    <div className="text-3xl font-black text-emerald-400">
                      S/ {netBalance.toFixed(2)}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      Ingresos S/ {totalIngresos.toFixed(0)} · Egresos S/ {totalEgresos.toFixed(0)}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-3xl font-black text-white">
                      {
                        orders.filter(
                          (o) => o.technicianId === currentUser.id && o.status !== "ENTREGADO"
                        ).length
                      }
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      Equipos asignados a tu nombre
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white rounded-3xl border border-zinc-200/70 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-zinc-900">Últimas Órdenes Recientes</h2>
                <button
                  onClick={() => setActiveTab("ordenes")}
                  className="text-xs font-bold text-[#00A8E8] hover:underline cursor-pointer"
                >
                  Ver todas →
                </button>
              </div>
              <div className="space-y-2.5">
                {orders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="p-3.5 rounded-2xl bg-[#F8F9FA] hover:bg-zinc-100/80 border border-zinc-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-black text-zinc-900">
                          {order.id}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-zinc-200 text-zinc-600">
                          {order.device.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            ALL_STATUSES_MAP[order.status]?.color
                          }`}
                        >
                          {ALL_STATUSES_MAP[order.status]?.label}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-zinc-800 mt-1 truncate">
                        {order.device.brand} {order.device.model} — {order.customer.name}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-[11px] font-semibold text-zinc-600">
                        {order.technicianName}
                      </div>
                      <div className="text-[10px] text-zinc-400">{order.createdAt}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-zinc-200/70 shadow-sm p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-zinc-900">Equipo Técnico</h2>
                  <button
                    onClick={() => setActiveTab("tecnicos")}
                    className="text-xs font-bold text-[#EE2B2B] hover:underline cursor-pointer"
                  >
                    Gestionar →
                  </button>
                </div>
                <div className="space-y-3">
                  {technicians.map((tech) => {
                    const count = orders.filter(
                      (o) => o.technicianId === tech.id && o.status !== "ENTREGADO"
                    ).length;
                    return (
                      <div
                        key={tech.id}
                        className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200/60 flex items-center justify-between"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-zinc-900 truncate">
                            {tech.name}
                          </div>
                          <div className="text-[10px] text-zinc-500">{tech.status}</div>
                        </div>
                        <div className="px-2.5 py-1 rounded-xl bg-white border border-zinc-200 text-xs font-black text-zinc-900">
                          {count} activas
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200/70 text-[11px] text-sky-900">
                <strong>Recordatorio de garantía:</strong> Todo servicio reparado cuenta con{" "}
                <strong>60 días</strong> de garantía en mano de obra (S/ 0).
              </div>
            </div>
          </div>
        </div>
      );

      const renderOrders = () => (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-black text-zinc-900 tracking-tight">
                Órdenes de Servicio y Garantías
              </h1>
              <p className="text-xs text-zinc-500">
                Haz clic en cualquier orden para ver diagnóstico, editar datos, enviar WhatsApp o imprimir ticket QR.
              </p>
            </div>
            <button
              onClick={() => setActiveTab("ingreso")}
              className="px-4 py-2.5 rounded-2xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold shadow-md shadow-red-500/20 flex items-center gap-2 self-start sm:self-auto cursor-pointer"
            >
              <Icon name="PlusCircle" className="w-4 h-4" />
              Registrar ingreso
            </button>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-zinc-200/70 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Icon name="Search" className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar orden, cliente, DNI, marca..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold text-zinc-700 outline-none focus:bg-white focus:border-[#00A8E8]"
            >
              <option value="ALL">Todas las categorías</option>
              {DEVICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={flowFilter}
              onChange={(e) => setFlowFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold text-zinc-700 outline-none focus:bg-white focus:border-[#00A8E8]"
            >
              <option value="ALL">Todos los flujos</option>
              <option value="SERVICIO">Servicio Técnico</option>
              <option value="GARANTIA">Garantías (RMA)</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold text-zinc-700 outline-none focus:bg-white focus:border-[#00A8E8]"
            >
              <option value="ALL">Todos los estados</option>
              {Object.values(ALL_STATUSES_MAP).map((st) => (
                <option key={st.code} value={st.code}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-3xl border border-zinc-200/70 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FA] border-b border-zinc-200 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    <th className="py-3.5 px-4">Orden</th>
                    <th className="py-3.5 px-4">Cliente</th>
                    <th className="py-3.5 px-4">Categoría / Equipo</th>
                    <th className="py-3.5 px-4">Técnico</th>
                    <th className="py-3.5 px-4">Estado</th>
                    <th className="py-3.5 px-4 text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-zinc-400">
                        No se encontraron órdenes con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const { balance } = calculateOrderTotal(order);
                      const canEdit =
                        isSuperAdmin || order.technicianId === currentUser.id;
                      return (
                        <tr
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          className="hover:bg-[#F8F9FA] transition cursor-pointer"
                        >
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-black text-zinc-900">
                              {order.id}
                            </div>
                            <div className="text-[10px] text-zinc-400">{order.createdAt}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-zinc-900">
                              {order.customer.name}
                            </div>
                            <div className="text-[11px] text-zinc-500">
                              {order.customer.phone}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
                                {order.device.category}
                              </span>
                              <span className="font-semibold text-zinc-800">
                                {order.device.brand} {order.device.model}
                              </span>
                            </div>
                            <div className="text-[11px] text-zinc-500 truncate max-w-xs mt-0.5">
                              {order.reportedIssue}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-semibold text-zinc-800">
                              {order.technicianName}
                            </div>
                            {!canEdit && (
                              <span className="text-[10px] text-amber-600 font-semibold inline-flex items-center gap-1">
                                <Icon name="Eye" className="w-3 h-3" /> Solo lectura
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                                ALL_STATUSES_MAP[order.status]?.color
                              }`}
                            >
                              {ALL_STATUSES_MAP[order.status]?.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap font-bold text-zinc-900">
                            S/ {balance.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );

      const renderIngreso = () => (
        <div className="max-w-4xl mx-auto space-y-5">
          <div>
            <h1 className="text-2xl font-black text-zinc-900 tracking-tight">
              Registrar Ingreso de Equipo
            </h1>
            <p className="text-xs text-zinc-500">
              Completa el formato oficial de recepción para generar correlativo y comprobante QR.
            </p>
          </div>

          <form onSubmit={handleCreateOrder} className="space-y-4">
            <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormFlow("SERVICIO")}
                  className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                    formFlow === "SERVICIO"
                      ? "border-[#EE2B2B] bg-red-50/40"
                      : "border-zinc-200 bg-[#F8F9FA]"
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-zinc-900">
                    <Icon name="Wrench" className="w-4 h-4 text-[#EE2B2B]" />
                    Servicio Técnico
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Reparaciones, mantenimiento preventivo y repuestos en taller.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setFormFlow("GARANTIA")}
                  className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                    formFlow === "GARANTIA"
                      ? "border-[#00A8E8] bg-sky-50/40"
                      : "border-zinc-200 bg-[#F8F9FA]"
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-zinc-900">
                    <Icon name="ShieldCheck" className="w-4 h-4 text-[#00A8E8]" />
                    Garantía (RMA)
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Evaluación de garantía de producto comprado en CyM / STA.
                  </p>
                </button>
              </div>

              {formFlow === "GARANTIA" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      N° Boleta / Factura de Compra *
                    </label>
                    <input
                      required
                      type="text"
                      value={formDocCompra}
                      onChange={(e) => setFormDocCompra(e.target.value)}
                      placeholder="Ej. F001-0005120"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Fecha de Compra
                    </label>
                    <input
                      type="date"
                      value={formFechaCompra}
                      onChange={(e) => setFormFechaCompra(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">1. Datos del Cliente</h3>
                  </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    DNI / RUC *
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      type="text"
                      maxLength={11}
                      value={formDni}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setFormDni(val);
                        if (val.length === 8 || val.length === 11) {
                          handleFormDniLookup(val);
                        }
                      }}
                      placeholder="Ej. 45892310 o 20604589123"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                    />
                    <button
                      type="button"
                      onClick={() => handleFormDniLookup(formDni)}
                      disabled={isLookingUpFormDni}
                      className="px-3.5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Icon name="Search" className="w-3.5 h-3.5" />
                      <span>{isLookingUpFormDni ? "Buscando..." : "Buscar"}</span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Cliente / Razón Social *
                  </label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Se rellena automático o escríbelo"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    WhatsApp / Celular *
                  </label>
                  <input
                    required
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="Ej. 959378700"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Correo (Opcional)
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="cliente@correo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-zinc-900">
                2. Identificación del Equipo y Falla
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Categoría *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold outline-none focus:bg-white focus:border-[#00A8E8]"
                  >
                    {DEVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Marca *
                  </label>
                  <input
                    required
                    type="text"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="Ej. Lenovo, Samsung, Epson"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Modelo *
                  </label>
                  <input
                    required
                    type="text"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    placeholder="Ej. IdeaPad 3, Galaxy A54"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    N° Serie / IMEI
                  </label>
                  <input
                    type="text"
                    value={formSerial}
                    onChange={(e) => setFormSerial(e.target.value)}
                    placeholder="S/N o IMEI"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Clave / Patrón de desbloqueo
                  </label>
                  <input
                    type="text"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    placeholder="Sin clave / PIN"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Adelanto (S/)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formAdvance}
                    onChange={(e) => setFormAdvance(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Accesorios dejados
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ACCESSORIES_LIST.map((acc) => {
                      const active = formAccessories.includes(acc);
                      return (
                        <button
                          type="button"
                          key={acc}
                          onClick={() => toggleFormArray(formAccessories, setFormAccessories, acc)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                            active
                              ? "bg-zinc-900 text-white border-zinc-900"
                              : "bg-[#F8F9FA] text-zinc-600 border-zinc-200"
                          }`}
                        >
                          {acc}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Estado físico inicial
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PHYSICAL_STATES_LIST.map((st) => {
                      const active = formPhysical.includes(st);
                      return (
                        <button
                          type="button"
                          key={st}
                          onClick={() => toggleFormArray(formPhysical, setFormPhysical, st)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                            active
                              ? "bg-[#00A8E8] text-white border-[#00A8E8]"
                              : "bg-[#F8F9FA] text-zinc-600 border-zinc-200"
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Falla reportada por el cliente / Servicio solicitado *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formIssue}
                  onChange={(e) => setFormIssue(e.target.value)}
                  placeholder="Describe el problema que reporta el cliente..."
                  className="w-full p-3.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                />
              </div>

              <div className="pt-2 border-t border-zinc-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-semibold text-zinc-700">
                      Fotos / Capturas de Recepción ({formPhotos.length})
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      Opcional: adjunta fotos del estado físico o accesorios del equipo.
                    </span>
                  </div>
                  <label className="px-3.5 py-2 rounded-xl bg-[#00A8E8] hover:bg-[#0092ca] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition">
                    <Icon name="Camera" className="w-3.5 h-3.5" />
                    <span>Subir Fotos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFormPhotosUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {formPhotos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {formPhotos.map((p) => (
                      <div
                        key={p.id}
                        className="relative rounded-xl overflow-hidden border border-zinc-200 aspect-square bg-[#F8F9FA]"
                      >
                        <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setFormPhotos((prev) => prev.filter((item) => item.id !== p.id))
                          }
                          className="absolute top-1 right-1 p-1 rounded-lg bg-black/65 hover:bg-[#EE2B2B] text-white cursor-pointer"
                        >
                          <Icon name="X" className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {isSuperAdmin && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Asignar Técnico Responsable
                  </label>
                  <select
                    value={formTechId}
                    onChange={(e) => setFormTechId(e.target.value)}
                    className="w-full sm:w-72 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold outline-none focus:bg-white focus:border-[#00A8E8]"
                  >
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} — {t.branch || "Sucursal 1"} — {t.status}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("ordenes")}
                className="px-5 py-3 rounded-2xl bg-white border border-zinc-200 text-zinc-700 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold shadow-lg shadow-red-500/20 cursor-pointer"
              >
                Registrar Orden y Generar QR
              </button>
            </div>
          </form>
        </div>
      );

      const renderTechnicians = () => {
        const qTech = techSearchQuery.trim().toLowerCase();
        const filteredTechnicians = technicians.filter((tech) => {
          const matchesStatus =
            techStatusFilter === "ALL" || tech.status === techStatusFilter;
          if (!matchesStatus) return false;
          if (!qTech) return true;

          const techOrders = orders.filter((o) => o.technicianId === tech.id);
          const matchesTechFields =
            tech.name.toLowerCase().includes(qTech) ||
            tech.username.toLowerCase().includes(qTech) ||
            (tech.specialty || "").toLowerCase().includes(qTech) ||
            (tech.phone || "").includes(qTech);

          const matchesAnyAssignedOrder = techOrders.some(
            (o) =>
              o.id.toLowerCase().includes(qTech) ||
              o.customer.name.toLowerCase().includes(qTech) ||
              o.customer.dniRuc.includes(qTech) ||
              o.device.brand.toLowerCase().includes(qTech) ||
              o.device.model.toLowerCase().includes(qTech) ||
              o.device.category.toLowerCase().includes(qTech)
          );

          return matchesTechFields || matchesAnyAssignedOrder;
        });

        return (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black text-zinc-900 tracking-tight">
                  Equipo de Técnicos
                </h1>
                <p className="text-xs text-zinc-500">
                  {isSuperAdmin
                    ? "Crea técnicos, edita sus datos, cambia estados y despliega sus órdenes asignadas."
                    : "Despliega cualquier técnico para consultar sus trabajos. Solo puedes editar tus propias órdenes."}
                </p>
              </div>

              {isSuperAdmin && (
                <button
                  onClick={() => setShowCreateTechModal(true)}
                  className="px-4 py-2.5 rounded-2xl bg-[#EE2B2B] hover:bg-[#d62222] text-white text-xs font-bold shadow-md shadow-red-500/20 flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                >
                  <Icon name="UserPlus" className="w-4 h-4" />
                  Crear Nuevo Técnico
                </button>
              )}
            </div>

            <div className="bg-white p-4 rounded-3xl border border-zinc-200/70 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative sm:col-span-2">
                <Icon
                  name="Search"
                  className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  type="text"
                  value={techSearchQuery}
                  onChange={(e) => setTechSearchQuery(e.target.value)}
                  placeholder="Buscar técnico, especialidad, orden (ORD-...), cliente o equipo..."
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                />
              </div>

              <select
                value={techStatusFilter}
                onChange={(e) => setTechStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold text-zinc-700 outline-none focus:bg-white focus:border-[#00A8E8]"
              >
                <option value="ALL">Todos los estados</option>
                {TECH_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {filteredTechnicians.length === 0 ? (
                <div className="bg-white rounded-3xl border border-zinc-200/70 p-8 text-center text-xs text-zinc-400">
                  No se encontraron técnicos ni trabajos que coincidan con "{techSearchQuery}".
                </div>
              ) : (
                filteredTechnicians.map((tech) => {
                  const techOrders = orders.filter((o) => o.technicianId === tech.id);
                  const visibleOrders = qTech
                    ? techOrders.filter(
                        (o) =>
                          tech.name.toLowerCase().includes(qTech) ||
                          (tech.specialty || "").toLowerCase().includes(qTech) ||
                          o.id.toLowerCase().includes(qTech) ||
                          o.customer.name.toLowerCase().includes(qTech) ||
                          o.customer.dniRuc.includes(qTech) ||
                          o.device.brand.toLowerCase().includes(qTech) ||
                          o.device.model.toLowerCase().includes(qTech) ||
                          o.device.category.toLowerCase().includes(qTech)
                      )
                    : techOrders;
                  const isExpanded =
                    !!expandedTechIds[tech.id] ||
                    (qTech.length > 0 &&
                      !tech.name.toLowerCase().includes(qTech) &&
                      visibleOrders.length > 0);
                  const isMe = currentUser.id === tech.id;

                  return (
                    <div
                      key={tech.id}
                      className="bg-white rounded-3xl border border-zinc-200/70 shadow-sm overflow-hidden"
                    >
                      <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-white font-black text-base flex items-center justify-center shrink-0">
                            {tech.name
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-bold text-zinc-900">{tech.name}</h3>
                              <span className={"text-xl font-black px-4 py-1 rounded-xl border " + (tech.branch === "Sucursal 2" ? "bg-sky-50 text-[#00A8E8] border-sky-200" : "bg-red-50 text-[#EE2B2B] border-red-200")}>{tech.branch || "Sucursal 1"}</span>
                              {isMe && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#EE2B2B] border border-red-200">
                                  Tú
                                </span>
                              )}
                              <span className="text-xs text-zinc-400 font-mono">@{tech.username}</span>
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">
                              {tech.specialty}
                              {tech.phone ? ` · Tel: ${tech.phone}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {isSuperAdmin && (
                            <button
                              onClick={() => setEditingTech(tech)}
                              className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] hover:bg-zinc-200/70 border border-zinc-200 text-xs font-bold text-zinc-700 flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <Icon name="Pencil" className="w-3.5 h-3.5" />
                              Editar
                            </button>
                          )}

                          {isSuperAdmin ? (
                            <select
                              value={tech.status}
                              onChange={(e) => handleChangeTechStatus(tech.id, e.target.value)}
                              className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-bold text-zinc-700 outline-none focus:border-[#00A8E8]"
                            >
                              {TECH_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-bold text-zinc-700">
                              {tech.status}
                            </span>
                          )}

                          <span className="px-3 py-1.5 rounded-xl bg-sky-50 text-[#00A8E8] border border-sky-200 text-xs font-bold">
                            {techOrders.length} {techOrders.length === 1 ? "orden" : "órdenes"}
                          </span>

                          <button
                            onClick={() => toggleExpandTech(tech.id)}
                            className="px-4 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{isExpanded ? "Ocultar" : "Desplegar"}</span>
                            <Icon name={isExpanded ? "ChevronUp" : "ChevronDown"} className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-5 pb-5 pt-2 border-t border-zinc-100 bg-[#F8F9FA]/70">
                          {visibleOrders.length === 0 ? (
                            <p className="text-xs text-zinc-400 py-4 text-center">
                              Este técnico aún no tiene órdenes asignadas que coincidan.
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                              {visibleOrders.map((order) => {
                                const canEdit = isSuperAdmin || isMe;
                                return (
                                  <div
                                    key={order.id}
                                    onClick={() => setSelectedOrder(order)}
                                    className="p-4 rounded-2xl bg-white hover:border-[#00A8E8] border border-zinc-200/80 shadow-sm transition cursor-pointer flex flex-col justify-between gap-2"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <span className="font-mono text-xs font-black text-zinc-900">
                                          {order.id}
                                        </span>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600">
                                          {order.device.category}
                                        </span>
                                      </div>
                                      <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                          ALL_STATUSES_MAP[order.status]?.color
                                        }`}
                                      >
                                        {ALL_STATUSES_MAP[order.status]?.label}
                                      </span>
                                    </div>
                                    <div>
                                      <div className="text-xs font-bold text-zinc-900">
                                        {order.device.brand} {order.device.model}
                                      </div>
                                      <div className="text-[11px] text-zinc-500">
                                        Cliente: {order.customer.name} · {order.customer.phone}
                                      </div>
                                      <p className="text-[11px] text-zinc-600 mt-1 line-clamp-2">
                                        {order.reportedIssue}
                                      </p>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-zinc-100 text-[10px]">
                                      <span className="text-zinc-400">{order.createdAt}</span>
                                      <span
                                        className={`font-bold flex items-center gap-1 ${
                                          canEdit ? "text-[#00A8E8]" : "text-amber-600"
                                        }`}
                                      >
                                        {canEdit ? (
                                          <>
                                            <Icon name="Pencil" className="w-3 h-3" /> Editar / Gestionar
                                          </>
                                        ) : (
                                          <>
                                            <Icon name="Eye" className="w-3 h-3" /> Ver (Solo lectura)
                                          </>
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      };

      const renderCaja = () => {
        if (!isSuperAdmin) {
          return (
            <div className="bg-white rounded-3xl border border-zinc-200 p-10 text-center max-w-lg mx-auto mt-10">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#EE2B2B] flex items-center justify-center mx-auto mb-4">
                <Icon name="Lock" className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-black text-zinc-900">Acceso Restringido</h2>
              <p className="text-xs text-zinc-500 mt-2">
                El módulo de Caja y Liquidaciones está reservado exclusivamente para el Super Administrador (Oswaldo Rosas).
              </p>
            </div>
          );
        }

        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black text-zinc-900 tracking-tight">
                Caja y Liquidaciones
              </h1>
              <p className="text-xs text-zinc-500">
                Cobra órdenes listas para entrega, registra egresos de repuestos y controla el balance diario en Soles (S/).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                  <span>Ingresos Totales</span>
                  <Icon name="TrendingUp" className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-600 mt-2">
                  S/ {totalIngresos.toFixed(2)}
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                  <span>Egresos / Repuestos</span>
                  <Icon name="TrendingDown" className="w-4 h-4 text-[#EE2B2B]" />
                </div>
                <div className="text-2xl font-black text-[#EE2B2B] mt-2">
                  S/ {totalEgresos.toFixed(2)}
                </div>
              </div>

              <div className="bg-zinc-900 p-5 rounded-3xl text-white shadow-md">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                  <span>Balance Neto</span>
                  <Icon name="Wallet" className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-black text-emerald-400 mt-2">
                  S/ {netBalance.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-zinc-900">
                Órdenes Listas para Cobro y Entrega ({readyToDeliverOrders.length})
              </h2>

              {readyToDeliverOrders.length === 0 ? (
                <p className="text-xs text-zinc-400 py-4 text-center">
                  No hay órdenes pendientes de cobro en este momento.
                </p>
              ) : (
                <div className="space-y-3">
                  {readyToDeliverOrders.map((order) => {
                    const { total, advance, balance } = calculateOrderTotal(order);
                    return (
                      <div
                        key={order.id}
                        className="p-4 rounded-2xl bg-[#F8F9FA] border border-zinc-200/70 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-black text-zinc-900">
                              {order.id}
                            </span>
                            <span className="text-xs font-bold text-zinc-800">
                              {order.customer.name}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {order.device.category} — {order.device.brand} {order.device.model} ·
                            Técnico: {order.technicianName}
                          </p>
                          <p className="text-[11px] text-zinc-600 mt-1">
                            Total: S/ {total.toFixed(2)} · Adelanto: S/ {advance.toFixed(2)} ·{" "}
                            <strong className="text-emerald-700">
                              Saldo a cobrar: S/ {balance.toFixed(2)}
                            </strong>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={paymentMethodsByOrder[order.id] || "Efectivo"}
                            onChange={(e) =>
                              setPaymentMethodsByOrder((prev) => ({
                                ...prev,
                                [order.id]: e.target.value
                              }))
                            }
                            className="px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-semibold outline-none"
                          >
                            {PAYMENT_METHODS.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => handleCollectOrder(order)}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                          >
                            Cobrar y Entregar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-zinc-900">Movimientos del Día</h2>
                <div className="space-y-2">
                  {cashMovements.map((mov) => (
                    <div
                      key={mov.id}
                      className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-zinc-200/60 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-zinc-800 truncate">{mov.concept}</div>
                        <div className="text-[10px] text-zinc-500">
                          {mov.date} · {mov.method}
                        </div>
                      </div>
                      <span
                        className={`font-black whitespace-nowrap ${
                          mov.type === "INGRESO" ? "text-emerald-600" : "text-[#EE2B2B]"
                        }`}
                      >
                        {mov.type === "INGRESO" ? "+" : "-"} S/ {Number(mov.amount).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-zinc-200/70 shadow-sm">
                <h2 className="text-sm font-bold text-zinc-900 mb-3">
                  Registrar Egreso (Repuestos / Gastos)
                </h2>
                <form onSubmit={handleAddExpense} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Concepto *
                    </label>
                    <input
                      required
                      type="text"
                      value={expenseConcept}
                      onChange={(e) => setExpenseConcept(e.target.value)}
                      placeholder="Ej. Compra pantalla S23 Ultra"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Monto (S/) *
                      </label>
                      <input
                        required
                        type="number"
                        min="1"
                        value={expenseAmount}
                        onChange={(e) => setExpenseAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs outline-none focus:bg-white focus:border-[#00A8E8]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Método
                      </label>
                      <select
                        value={expenseMethod}
                        onChange={(e) => setExpenseMethod(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-xs font-semibold outline-none"
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer"
                  >
                    Registrar Egreso
                  </button>
                </form>
              </div>
            </div>
          </div>
        );
      };

      return (
        <div className="min-h-screen bg-[#F8F9FA] flex text-zinc-900">
          <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-zinc-200/80 p-5 justify-between sticky top-0 h-screen">
            <div className="space-y-8">
              <CyMLogo />
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#EE2B2B] text-white shadow-md shadow-red-500/20"
                          : "text-zinc-600 hover:bg-[#F8F9FA] hover:text-zinc-900"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon name={item.icon} className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.restricted && (
                        <Icon name="Lock" className={`w-3.5 h-3.5 ${active ? "text-white/80" : "text-zinc-400"}`} />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-zinc-100 space-y-3">
              <div className="p-3 rounded-2xl bg-[#F8F9FA] border border-zinc-200/60">
                <div className="text-xs font-bold text-zinc-900 truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] font-semibold text-[#00A8E8]">
                  {currentUser.roleLabel}
                </div>
              </div>
              <button
                onClick={() => (supabase.auth.signOut(), setCurrentUser(null))}
                className="w-full py-2.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Icon name="LogOut" className="w-3.5 h-3.5" />
                Cerrar Sesión
              </button>
            </div>
          </aside>

          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setMobileMenuOpen(false)}
              />
              <div className="relative w-72 max-w-[80vw] bg-white h-full p-5 flex flex-col justify-between shadow-2xl z-10">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <CyMLogo compact />
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-xl hover:bg-zinc-100 text-zinc-500 cursor-pointer"
                    >
                      <Icon name="X" className="w-5 h-5" />
                    </button>
                  </div>
                  <nav className="space-y-1.5">
                    {navItems.map((item) => {
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition cursor-pointer ${
                            active
                              ? "bg-[#EE2B2B] text-white shadow-md shadow-red-500/20"
                              : "text-zinc-600 hover:bg-[#F8F9FA]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon name={item.icon} className="w-4 h-4" />
                            <span>{item.label}</span>
                          </div>
                          {item.restricted && <Icon name="Lock" className="w-3.5 h-3.5 opacity-70" />}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-4 border-t border-zinc-100 space-y-3">
                  <div className="p-3 rounded-2xl bg-[#F8F9FA]">
                    <div className="text-xs font-bold text-zinc-900">{currentUser.name}</div>
                    <div className="text-[10px] font-semibold text-[#00A8E8]">
                      {currentUser.roleLabel}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      (supabase.auth.signOut(), setCurrentUser(null));
                    }}
                    className="w-full py-2.5 rounded-2xl bg-zinc-100 text-zinc-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Icon name="LogOut" className="w-3.5 h-3.5" />
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 flex flex-col min-w-0">
            <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 rounded-xl bg-[#F8F9FA] border border-zinc-200 text-zinc-700 cursor-pointer"
                  aria-label="Abrir menú"
                >
                  <Icon name="Menu" className="w-5 h-5" />
                </button>
                <CyMLogo compact />
              </div>
              <span className="text-xs font-bold text-zinc-700 truncate max-w-[140px]">
                {currentUser.name}
              </span>
            </header>

            <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
              {activeTab === "dashboard" && renderDashboard()}
              {activeTab === "ordenes" && renderOrders()}
              {activeTab === "ingreso" && renderIngreso()}
              {activeTab === "tecnicos" && renderTechnicians()}
              {activeTab === "caja" && renderCaja()}
            </main>
          </div>

          {selectedOrder && (
            <OrderDetailModal
              order={selectedOrder}
              currentUser={currentUser}
              technicians={technicians}
              decolectaToken={decolectaToken}
              onClose={() => setSelectedOrder(null)}
              onUpdateOrder={handleUpdateOrder}
              onDeleteOrder={handleDeleteOrder}
              onOpenTicket={(ord) => setTicketOrder(ord)}
              onNotify={showToast}
            />
          )}

          {ticketOrder && (
            <TicketModal order={ticketOrder} onClose={() => setTicketOrder(null)} />
          )}

          {showCreateTechModal && (
            <CreateTechnicianModal
              existingUsers={users}
              onClose={() => setShowCreateTechModal(false)}
              onCreate={handleCreateTechnician}
            />
          )}

          {editingTech && (
            <EditTechnicianModal
              tech={editingTech}
              onClose={() => setEditingTech(null)}
              onSave={handleUpdateTechnician}
            />
          )}

          {toast && (
            <div
              className={`fixed bottom-5 right-5 z-50 px-4 py-3.5 rounded-2xl shadow-2xl border text-xs font-semibold flex items-center gap-3 max-w-sm transition-all ${
                toast.type === "warning"
                  ? "bg-amber-950 text-amber-100 border-amber-700"
                  : toast.type === "info"
                  ? "bg-sky-950 text-sky-100 border-sky-700"
                  : "bg-zinc-900 text-white border-zinc-700"
              }`}
            >
              <Icon
                name={
                  toast.type === "warning"
                    ? "AlertTriangle"
                    : toast.type === "info"
                    ? "Info"
                    : "CheckCircle2"
                }
                className={`w-4 h-4 shrink-0 ${
                  toast.type === "warning"
                    ? "text-amber-400"
                    : toast.type === "info"
                    ? "text-sky-400"
                    : "text-emerald-400"
                }`}
              />
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <Icon name="X" className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      );
    }

    
window.addEventListener("hashchange", () => window.location.reload());

export default function Root() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 antialiased">
      {window.location.hash === "#seguimiento" ? <ClientPage /> : <App />}
    </div>
  );
}
