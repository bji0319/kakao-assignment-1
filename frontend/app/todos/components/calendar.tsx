"use client";

import { formatDateKey } from "../date-utils";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const dateMoveButtonClass =
  "min-h-10 rounded-lg bg-[#f2eff8] px-3.5 font-bold text-[#672be0] transition-colors hover:bg-[#672be0] hover:text-white";

const calendarDayBaseClass =
  "min-h-[42px] rounded-lg border border-transparent bg-[#faf9fd] font-bold text-[#202124] transition-colors hover:border-[#672be0] hover:bg-[#f2eff8] hover:text-[#672be0] max-[560px]:min-h-9";

type CalendarDay =
  | {
      type: "empty";
      id: string;
    }
  | {
      type: "date";
      id: string;
      date: Date;
      day: number;
    };

type CalendarProps = {
  selectedDate: Date;
  visibleDate: Date;
  onDateSelect: (date: Date) => void;
  onMonthMove: (monthOffset: number) => void;
};

function getCalendarDays(visibleDate: Date): CalendarDay[] {
  const year = visibleDate.getFullYear();
  const month = visibleDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const emptyDays = Array.from({ length: firstDay.getDay() }, (_, index) => ({
    type: "empty" as const,
    id: `empty-${index}`,
  }));
  const monthDays = Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(year, month, index + 1);

    return {
      type: "date" as const,
      id: formatDateKey(date),
      date,
      day: index + 1,
    };
  });

  return [...emptyDays, ...monthDays];
}

export default function Calendar({
  selectedDate,
  visibleDate,
  onDateSelect,
  onMonthMove,
}: CalendarProps) {
  const todayKey = formatDateKey(new Date());
  const selectedDateKey = formatDateKey(selectedDate);
  const calendarDays = getCalendarDays(visibleDate);

  return (
    <>
      <div className="mb-2 flex justify-end">
        <button
          className={dateMoveButtonClass}
          type="button"
          onClick={() => onDateSelect(new Date())}
        >
          오늘
        </button>
      </div>

      <div
        className="mb-3 grid grid-cols-[auto_1fr_auto] items-center gap-2.5 rounded-lg border border-[#e6e2ee] bg-[#faf9fd] p-3 max-[560px]:grid-cols-2"
        aria-label="월 이동"
      >
        <button
          className={dateMoveButtonClass}
          type="button"
          onClick={() => onMonthMove(-1)}
        >
          이전 달
        </button>
        <p className="m-0 text-center text-lg font-extrabold text-[#202124] max-[560px]:col-span-2 max-[560px]:row-start-1 max-[560px]:text-base">
          {visibleDate.getFullYear()}년 {visibleDate.getMonth() + 1}월
        </p>
        <button
          className={dateMoveButtonClass}
          type="button"
          onClick={() => onMonthMove(1)}
        >
          다음 달
        </button>
      </div>

      <div
        className="mb-4 rounded-lg border border-[#e6e2ee] bg-white p-3 max-[560px]:p-2.5"
        aria-label="날짜 선택 달력"
      >
        <div
          className="mb-2 grid grid-cols-7 gap-1.5 max-[560px]:gap-1"
          aria-hidden="true"
        >
          {WEEKDAYS.map((weekday) => (
            <span
              key={weekday}
              className="text-center text-[13px] font-bold text-[#777482]"
            >
              {weekday}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5 max-[560px]:gap-1">
          {calendarDays.map((calendarDay) => {
            if (calendarDay.type === "empty") {
              return (
                <span
                  key={calendarDay.id}
                  className="min-h-[42px] max-[560px]:min-h-9"
                  aria-hidden="true"
                />
              );
            }

            const dateKey = formatDateKey(calendarDay.date);
            const className = [
              calendarDayBaseClass,
              dateKey === selectedDateKey
                ? "border-[#672be0] bg-[#e6ddfa] text-[#202124] shadow-[0_8px_18px_rgba(103,43,224,0.16)] hover:bg-[#e6ddfa] hover:text-[#202124]"
                : "",
              dateKey === todayKey && dateKey !== selectedDateKey
                ? "border-[#672be0] bg-[#f2eff8] text-[#672be0] shadow-[inset_0_0_0_1px_rgba(103,43,224,0.2)]"
                : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={calendarDay.id}
                className={className}
                type="button"
                aria-pressed={dateKey === selectedDateKey}
                aria-label={`${dateKey} 선택`}
                onClick={() => onDateSelect(calendarDay.date)}
              >
                {calendarDay.day}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
