import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PREFERRED_FOOT_OPTIONS, SEASON_OPTIONS } from "@/data/presets";
import {
  cn,
  getGradeBadgeClass,
  getGradeTierLabel,
  isSafeHttpUrl,
  resolveActionshotUrl,
} from "@/lib/utils";
import {
  POSITION_CODES,
  type CreatePlayerRequest,
  type PositionCode,
} from "@/types/api";

export interface PlayerFormValues {
  spid: string;
  name: string;
  season: string;
  position: PositionCode;
  ovr: string;
  salary: string;
  grade: number;
  nationality: string;
  club: string;
  preferredFoot: string;
  rating: number;
  imageUrl: string;
  seasonImageUrl: string;
  review: string;
}

export const EMPTY_PLAYER_FORM: PlayerFormValues = {
  spid: "",
  name: "",
  season: "ICON TM",
  position: "ST",
  ovr: "118",
  salary: "28",
  grade: 5,
  nationality: "",
  club: "",
  preferredFoot: "양발 (5/5)",
  rating: 5,
  imageUrl: "",
  seasonImageUrl:
    "https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/icontm.png",
  review: "",
};

/** CreatePlayerRequest/PlayerResponse를 폼 상태 문자열 객체로 변환 */
export function toFormValues(
  data: Partial<CreatePlayerRequest>
): PlayerFormValues {
  return {
    spid: data.spid != null ? String(data.spid) : "",
    name: data.name ?? "",
    season: data.season ?? "",
    position: data.position ?? "ST",
    ovr: data.ovr != null ? String(data.ovr) : "115",
    salary: data.salary != null ? String(data.salary) : "26",
    grade: data.grade ?? 5,
    nationality: data.nationality ?? "",
    club: data.club ?? "",
    preferredFoot: data.preferredFoot ?? "양발 (5/5)",
    rating: data.rating ?? 5,
    imageUrl: data.imageUrl ?? "",
    seasonImageUrl: data.seasonImageUrl ?? "",
    review: data.review ?? "",
  };
}

interface PlayerFormProps {
  initialValues: PlayerFormValues;
  submitLabel: string;
  submitting?: boolean;
  onCancel?: () => void;
  onChangeValues?: (values: PlayerFormValues) => void;
  onSubmit: (payload: CreatePlayerRequest) => void | Promise<void>;
}

type FieldErrors = Partial<Record<keyof PlayerFormValues, string>>;

/**
 * 선수 등록(/players/new) 및 상세 인라인 수정에서 공통으로 사용하는 입력 폼.
 * 백엔드 Jakarta Validation 규칙과 동일한 범위·URL 검증을 사전에 수행한다.
 */
export function PlayerForm({
  initialValues,
  submitLabel,
  submitting = false,
  onCancel,
  onChangeValues,
  onSubmit,
}: PlayerFormProps) {
  const [values, setValues] = useState<PlayerFormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    setValues(initialValues);
    setErrors({});
  }, [initialValues]);

  const updateField = <K extends keyof PlayerFormValues>(
    key: K,
    next: PlayerFormValues[K]
  ) => {
    setValues((prev) => {
      const updated = { ...prev, [key]: next };
      onChangeValues?.(updated);
      return updated;
    });
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  /** 입력한 9자리 SPID로 넥슨 공식 액션샷 PNG URL을 자동 생성한다. */
  const handleAutoFillActionshot = () => {
    const parsed = Number(values.spid.trim());
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setErrors((prev) => ({
        ...prev,
        spid: "유효한 양의 정수 SPID(예: 864200104)를 먼저 입력하세요.",
      }));
      return;
    }
    updateField("imageUrl", resolveActionshotUrl(parsed));
  };

  /** 시즌 배지 칩 클릭 시 시즌명과 시즌 배지 URL을 함께 반영 */
  const handleSelectSeasonPreset = (label: string, imageUrl: string) => {
    setValues((prev) => {
      const updated = { ...prev, season: label, seasonImageUrl: imageUrl };
      onChangeValues?.(updated);
      return updated;
    });
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.season;
      delete copy.seasonImageUrl;
      return copy;
    });
  };

  const validate = (): CreatePlayerRequest | null => {
    const nextErrors: FieldErrors = {};

    let spidNum: number | null = null;
    if (values.spid.trim().length > 0) {
      const n = Number(values.spid.trim());
      if (!Number.isInteger(n) || n <= 0) {
        nextErrors.spid = "SPID는 양의 정수여야 합니다.";
      } else {
        spidNum = n;
      }
    }

    if (!values.name.trim()) nextErrors.name = "선수명을 입력하세요.";
    if (!values.season.trim()) nextErrors.season = "시즌명을 입력하세요.";

    const ovrNum = Number(values.ovr);
    if (!Number.isInteger(ovrNum) || ovrNum < 1 || ovrNum > 150) {
      nextErrors.ovr = "OVR은 1~150 사이의 정수여야 합니다.";
    }

    const salaryNum = Number(values.salary);
    if (!Number.isInteger(salaryNum) || salaryNum < 1 || salaryNum > 50) {
      nextErrors.salary = "급여는 1~50 사이의 정수여야 합니다.";
    }

    if (values.grade < 1 || values.grade > 13) {
      nextErrors.grade = "강화 단계는 1~13강 사이여야 합니다.";
    }

    if (!values.nationality.trim()) {
      nextErrors.nationality = "국적을 입력하세요.";
    }
    if (!values.club.trim()) {
      nextErrors.club = "소속 클럽 또는 대표 팀컬러를 입력하세요.";
    }
    if (!values.preferredFoot.trim()) {
      nextErrors.preferredFoot = "주발 정보를 입력하세요.";
    }

    if (!values.imageUrl.trim()) {
      nextErrors.imageUrl = "선수 이미지 URL을 입력하세요.";
    } else if (!isSafeHttpUrl(values.imageUrl)) {
      nextErrors.imageUrl = "이미지 URL은 http:// 또는 https://로 시작해야 합니다.";
    }

    const trimmedSeasonUrl = values.seasonImageUrl.trim();
    if (trimmedSeasonUrl.length > 0 && !isSafeHttpUrl(trimmedSeasonUrl)) {
      nextErrors.seasonImageUrl =
        "시즌 배지 URL은 http:// 또는 https://로 시작해야 합니다.";
    }

    if (!values.review.trim()) {
      nextErrors.review = "인게임 체감 리뷰를 입력하세요.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return null;

    return {
      spid: spidNum,
      name: values.name.trim(),
      season: values.season.trim(),
      position: values.position,
      ovr: ovrNum,
      salary: salaryNum,
      grade: values.grade,
      nationality: values.nationality.trim(),
      club: values.club.trim(),
      preferredFoot: values.preferredFoot.trim(),
      rating: values.rating,
      imageUrl: values.imageUrl.trim(),
      // 빈 문자열을 보내면 백엔드 @Pattern("^https?://.*")에 걸리므로 null로 정규화
      seasonImageUrl: trimmedSeasonUrl.length > 0 ? trimmedSeasonUrl : null,
      review: values.review.trim(),
    };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = validate();
    if (!payload) return;
    void onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* 기본 신상 정보 */}
      <section className="space-y-4">
        <h2 className="border-b border-border pb-2 text-sm font-bold text-foreground">
          1. 기본 정보
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="player-name">
              선수명 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="player-name"
              placeholder="예: 손흥민"
              value={values.name}
              onChange={(e) => updateField("name", e.target.value)}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="player-spid">SPID (선택 · 9자리 고유 ID)</Label>
            <div className="flex gap-2">
              <Input
                id="player-spid"
                inputMode="numeric"
                placeholder="예: 864200104"
                value={values.spid}
                onChange={(e) => updateField("spid", e.target.value)}
                className="tnum"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAutoFillActionshot}
                className="h-9 shrink-0"
                title="SPID로 넥슨 공식 액션샷 URL 자동 완성"
              >
                <Sparkles className="size-3.5 text-primary" />
                URL 생성
              </Button>
            </div>
            {errors.spid && (
              <p className="text-xs text-destructive">{errors.spid}</p>
            )}
          </div>
        </div>

        {/* 시즌 선택 프리셋 + 직접 입력 */}
        <div className="space-y-2">
          <Label htmlFor="player-season">
            시즌명 <span className="text-destructive">*</span>
          </Label>
          <div className="flex flex-wrap gap-1.5">
            {SEASON_OPTIONS.map((opt) => {
              const active =
                values.season.trim().toUpperCase() === opt.label.toUpperCase();
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() =>
                    handleSelectSeasonPreset(opt.label, opt.imageUrl)
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "border-primary bg-accent text-primary font-semibold"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <img
                    src={opt.imageUrl}
                    alt={opt.label}
                    referrerPolicy="no-referrer"
                    className="h-3.5 w-auto object-contain"
                  />
                  {opt.label}
                </button>
              );
            })}
          </div>
          <Input
            id="player-season"
            placeholder="직접 입력 가능 (예: ICON TM, 26 TOTY, TK)"
            value={values.season}
            onChange={(e) => updateField("season", e.target.value)}
          />
          {errors.season && (
            <p className="text-xs text-destructive">{errors.season}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="player-nationality">
              국적 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="player-nationality"
              placeholder="예: 대한민국"
              value={values.nationality}
              onChange={(e) => updateField("nationality", e.target.value)}
            />
            {errors.nationality && (
              <p className="text-xs text-destructive">{errors.nationality}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="player-club">
              소속 클럽 / 팀컬러 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="player-club"
              placeholder="예: 대한민국 국가대표, 레알 마드리드"
              value={values.club}
              onChange={(e) => updateField("club", e.target.value)}
            />
            {errors.club && (
              <p className="text-xs text-destructive">{errors.club}</p>
            )}
          </div>
        </div>
      </section>

      {/* 포지션 / 스탯 / 강화 */}
      <section className="space-y-4">
        <h2 className="border-b border-border pb-2 text-sm font-bold text-foreground">
          2. 포지션 · 스탯 · 강화
        </h2>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="player-position">
              세부 포지션 <span className="text-destructive">*</span>
            </Label>
            <select
              id="player-position"
              value={values.position}
              onChange={(e) =>
                updateField("position", e.target.value as PositionCode)
              }
              className="flex h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm font-medium text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-primary"
            >
              {POSITION_CODES.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="player-ovr">
              OVR (1~150) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="player-ovr"
              type="number"
              min={1}
              max={150}
              value={values.ovr}
              onChange={(e) => updateField("ovr", e.target.value)}
              className="tnum"
            />
            {errors.ovr && (
              <p className="text-xs text-destructive">{errors.ovr}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="player-salary">
              급여 (1~50) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="player-salary"
              type="number"
              min={1}
              max={50}
              value={values.salary}
              onChange={(e) => updateField("salary", e.target.value)}
              className="tnum"
            />
            {errors.salary && (
              <p className="text-xs text-destructive">{errors.salary}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="player-foot">
              주발 / 약발 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="player-foot"
              list="preferred-foot-list"
              placeholder="예: 양발 (5/5)"
              value={values.preferredFoot}
              onChange={(e) => updateField("preferredFoot", e.target.value)}
            />
            <datalist id="preferred-foot-list">
              {PREFERRED_FOOT_OPTIONS.map((foot) => (
                <option key={foot} value={foot} />
              ))}
            </datalist>
            {errors.preferredFoot && (
              <p className="text-xs text-destructive">{errors.preferredFoot}</p>
            )}
          </div>
        </div>

        {/* 강화 단계 1~13 선택 버튼 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>
              강화 단계 (1~13강) <span className="text-destructive">*</span>
            </Label>
            <span className="tnum text-xs font-medium text-muted-foreground">
              선택됨: <strong className="text-foreground">+{values.grade}</strong> (
              {getGradeTierLabel(values.grade)})
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-13">
            {Array.from({ length: 13 }, (_, idx) => idx + 1).map((g) => {
              const selected = values.grade === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => updateField("grade", g)}
                  className={cn(
                    "tnum h-8 rounded border text-xs font-bold transition-all cursor-pointer",
                    selected
                      ? cn(
                          getGradeBadgeClass(g),
                          "ring-2 ring-primary ring-offset-1 scale-[1.03]"
                        )
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {g}
                </button>
              );
            })}
          </div>
          {errors.grade && (
            <p className="text-xs text-destructive">{errors.grade}</p>
          )}
        </div>
      </section>

      {/* 이미지 URL */}
      <section className="space-y-4">
        <h2 className="border-b border-border pb-2 text-sm font-bold text-foreground">
          3. 이미지 URL
        </h2>

        <div className="space-y-1.5">
          <Label htmlFor="player-image-url">
            선수 액션샷 / 프로필 URL <span className="text-destructive">*</span>
          </Label>
          <Input
            id="player-image-url"
            type="url"
            placeholder="https://fco.dn.nexoncdn.co.kr/live/externalAssets/common/playersAction/p864200104.png"
            value={values.imageUrl}
            onChange={(e) => updateField("imageUrl", e.target.value)}
          />
          {errors.imageUrl && (
            <p className="text-xs text-destructive">{errors.imageUrl}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="player-season-url">시즌 배지 URL (선택)</Label>
          <Input
            id="player-season-url"
            type="url"
            placeholder="https://ssl.nexon.com/s2/game/fc/online/obt/externalAssets/new/season/tk.png"
            value={values.seasonImageUrl}
            onChange={(e) => updateField("seasonImageUrl", e.target.value)}
          />
          {errors.seasonImageUrl && (
            <p className="text-xs text-destructive">{errors.seasonImageUrl}</p>
          )}
        </div>
      </section>

      {/* 체감 평가 & 리뷰 */}
      <section className="space-y-4">
        <h2 className="border-b border-border pb-2 text-sm font-bold text-foreground">
          4. 스카우팅 평가
        </h2>

        <div className="space-y-1.5">
          <Label>
            체감 별점 (1~5) <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center gap-3 rounded-md border border-border bg-muted/40 px-3 py-2">
            <StarRating
              value={values.rating}
              onChange={(next) => updateField("rating", next)}
              size="lg"
              showValue
            />
            <span className="text-xs text-muted-foreground">
              별을 클릭해 체감 점수를 선택하세요.
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="player-review">
            체감 리뷰 및 활용 메모 <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="player-review"
            rows={4}
            placeholder="침투 움직임, 드리블 체감, 슈팅 정확도, 추천 포메이션·파트너 조합 등을 기록하세요."
            value={values.review}
            onChange={(e) => updateField("review", e.target.value)}
          />
          {errors.review && (
            <p className="text-xs text-destructive">{errors.review}</p>
          )}
        </div>
      </section>

      <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={submitting}
          >
            취소
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="size-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
