import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PlayerCard } from "@/components/PlayerCard";
import {
  EMPTY_PLAYER_FORM,
  PlayerForm,
  toFormValues,
  type PlayerFormValues,
} from "@/components/PlayerForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QUICK_PLAYER_PRESETS } from "@/data/presets";
import { useCreatePlayer } from "@/hooks/usePlayers";
import { extractErrorMessage } from "@/lib/utils";
import type { CreatePlayerRequest } from "@/types/api";

/**
 * 새 선수 등록 페이지 (/players/new).
 * 좌측 입력 폼과 우측 실시간 선수 카드 미리보기(sticky)를 나란히 제공한다.
 */
export function PlayerCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreatePlayer();

  const [seedValues, setSeedValues] =
    useState<PlayerFormValues>(EMPTY_PLAYER_FORM);
  const [previewValues, setPreviewValues] =
    useState<PlayerFormValues>(EMPTY_PLAYER_FORM);

  const handleApplyPreset = (data: CreatePlayerRequest) => {
    const next = toFormValues(data);
    setSeedValues(next);
    setPreviewValues(next);
    toast.info(`${data.season} ${data.name} 프리셋이 적용되었습니다.`);
  };

  const handleSubmit = async (payload: CreatePlayerRequest) => {
    try {
      const created = await createMutation.mutateAsync(payload);
      toast.success(`${created.season} ${created.name} 선수가 등록되었습니다.`);
      navigate(`/players/${created.id}`, { replace: true });
    } catch (error) {
      toast.error(extractErrorMessage(error, "선수 등록에 실패했습니다."));
    }
  };

  const parsedSpid = Number(previewValues.spid.trim());

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          선수 목록으로 돌아가기
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
          새 선수 등록
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          9자리 SPID를 입력해 넥슨 공식 액션샷 URL을 자동 생성하거나, 아래 빠른
          프리셋으로 손쉽게 입력할 수 있습니다.
        </p>
      </div>

      {/* 빠른 입력 프리셋 바 */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 shadow-2xs">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
          <Sparkles className="size-3.5" />
          빠른 프리셋:
        </span>
        {QUICK_PLAYER_PRESETS.map((preset) => (
          <button
            key={preset.tag}
            type="button"
            onClick={() => handleApplyPreset(preset.data)}
            className="rounded-md border border-border bg-muted/70 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-primary cursor-pointer"
          >
            {preset.tag}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
        {/* 좌측 등록 폼 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">선수 정보 입력</CardTitle>
          </CardHeader>
          <CardContent>
            <PlayerForm
              initialValues={seedValues}
              submitLabel="선수 등록"
              submitting={createMutation.isPending}
              onCancel={() => navigate("/")}
              onChangeValues={setPreviewValues}
              onSubmit={handleSubmit}
            />
          </CardContent>
        </Card>

        {/* 우측 실시간 카드 미리보기 */}
        <aside className="space-y-3 lg:sticky lg:top-22">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              실시간 카드 미리보기
            </p>
            <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              LIVE
            </span>
          </div>
          <PlayerCard
            preview
            player={{
              spid:
                Number.isInteger(parsedSpid) && parsedSpid > 0
                  ? parsedSpid
                  : null,
              name: previewValues.name,
              season: previewValues.season,
              position: previewValues.position,
              ovr: Number(previewValues.ovr) || 0,
              salary: Number(previewValues.salary) || 0,
              grade: previewValues.grade,
              club: previewValues.club,
              nationality: previewValues.nationality,
              rating: previewValues.rating,
              imageUrl: previewValues.imageUrl,
              seasonImageUrl: previewValues.seasonImageUrl || null,
              review: previewValues.review,
            }}
          />
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            목록 화면에 표시되는 실제 카드 형태입니다. 액션샷 로드에 실패하면
            SPID 기반 미니 페이스온 또는 기본 실루엣으로 자동 전환됩니다.
          </p>
        </aside>
      </div>
    </div>
  );
}
