
import * as signalR from "@microsoft/signalr";

const API_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');

const connection = new signalR.HubConnectionBuilder()
    .withUrl(`${API_URL}/notificacao`, {
        accessTokenFactory: () => {
            const auth = localStorage.getItem("auth");

            if (!auth) return "";

            const dados = JSON.parse(auth);
            return dados.token;
        }
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();

export async function conectarNotificacoes() {
    try {
        if (connection.state === signalR.HubConnectionState.Disconnected) {
            await connection.start();
            console.log("SignalR conectado!");
        }
    } catch (error) {
        console.error("Erro ao conectar SignalR:", error);
        throw error;
    }
}

export function receberNotificacao(callback: (dados: any) => void) {
    connection.on("NovaVenda", callback);

    return () => {
        connection.off("NovaVenda", callback);
    };
}

export async function desconectarNotificacoes() {
    if (connection.state !== signalR.HubConnectionState.Disconnected) {
        await connection.stop();
    }
}
