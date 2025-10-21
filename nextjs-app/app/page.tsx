import { ApiKeyAuth } from "@/components/ApiKeyAuth";
import { ApiSignatureAuth } from "@/components/ApiSignatureAuth";
import { BasicAuth } from "@/components/BasicAuth";
import { JwtAuth } from "@/components/JwtAuth";
import { OAuth2Auth } from "@/components/OAuth2Auth";
import { JwtProvider } from "@/hooks/useJwt";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
          <h1 className="text-4xl font-bold text-center sm:text-left">
            SENG 401 Practical Crypto
          </h1>
          <BasicAuth />
          <ApiKeyAuth />
          <ApiSignatureAuth />
          <JwtProvider>
            <OAuth2Auth />
            <JwtAuth />
          </JwtProvider>
      </main>
    </div>
  );
}
