import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { countries, years } from "../data/gdpData";

const FONT_FAMILY =
	'"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "SimHei", sans-serif';

const BAR_GAP = 6;
const VISIBLE_BARS = 10;
const LEFT_MARGIN = 160;
const RIGHT_MARGIN = 140;
const TOP_AREA = 100;
const BOTTOM_AREA = 50;

interface BarItem {
	nameZh: string;
	code: string;
	color: string;
	currentGdp: number;
	rank: number;
}

export const GdpBarRace: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps, width, height } = useVideoConfig();

	const totalYears = years.length - 1;
	const totalFrames = fps * 30; // 30 seconds

	// 计算连续的年份进度
	const holdFrames = fps * 0.5; // 开头和结尾各停留0.5秒
	const transitionFrames = totalFrames - holdFrames * 2;
	const yearProgress = interpolate(
		frame,
		[holdFrames, holdFrames + transitionFrames],
		[0, totalYears],
		{ extrapolateLeft: "clamp", extrapolateRight: "clamp" },
	);

	const clampedProgress = Math.min(yearProgress, totalYears - 0.001);
	const yearIndex = Math.floor(clampedProgress);
	const yearFraction = clampedProgress - yearIndex;

	const currentYear = years[0] + clampedProgress;

	// 为每个国家插值 GDP
	const countryData = countries.map((country) => {
		const gdpStart = country.gdp[years[yearIndex]];
		const gdpEnd = country.gdp[years[yearIndex + 1]] ?? gdpStart;
		const currentGdp = interpolate(yearFraction, [0, 1], [gdpStart, gdpEnd], {
			extrapolateLeft: "clamp",
			extrapolateRight: "clamp",
		});
		return { ...country, currentGdp };
	});

	// 按 GDP 排序，取前 10
	const sorted = [...countryData].sort((a, b) => b.currentGdp - a.currentGdp);
	const top10: BarItem[] = sorted.slice(0, VISIBLE_BARS).map((c, i) => ({
		nameZh: c.nameZh,
		code: c.code,
		color: c.color,
		currentGdp: c.currentGdp,
		rank: i,
	}));

	const maxGdp = top10[0]?.currentGdp || 1;

	// 布局计算
	const chartTop = TOP_AREA;
	const chartBottom = height - BOTTOM_AREA;
	const chartHeight = chartBottom - chartTop;
	const barHeight = (chartHeight - BAR_GAP * (VISIBLE_BARS - 1)) / VISIBLE_BARS;
	const barMaxWidth = width - LEFT_MARGIN - RIGHT_MARGIN;

	// 进度条位置
	const progressWidth = width - 120;
	const progressLeft = 60;
	const progressTop = height - 25;

	return (
		<div
			style={{
				width,
				height,
				background: "linear-gradient(160deg, #0a0a1a 0%, #1a1a3e 40%, #0d1b2a 100%)",
				position: "relative",
				overflow: "hidden",
				fontFamily: FONT_FAMILY,
			}}
		>
			{/* 背景装饰 - 半透明网格线 */}
			{Array.from({ length: 6 }).map((_, i) => {
				const x = LEFT_MARGIN + (barMaxWidth / 6) * (i + 1);
				return (
					<div
						key={`grid-${i}`}
						style={{
							position: "absolute",
							left: x,
							top: chartTop,
							width: 1,
							height: chartHeight,
							background: "rgba(255,255,255,0.04)",
						}}
					/>
				);
			})}

			{/* 大号年份数字（背景） */}
			<div
				style={{
					position: "absolute",
					right: 30,
					top: chartTop - 10,
					color: "rgba(255,255,255,0.06)",
					fontSize: 200,
					fontWeight: 900,
					fontFamily: FONT_FAMILY,
					lineHeight: 1,
					userSelect: "none",
				}}
			>
				{Math.floor(currentYear)}
			</div>

			{/* 标题 */}
			<div
				style={{
					position: "absolute",
					top: 20,
					left: 0,
					right: 0,
					textAlign: "center",
					color: "white",
					fontSize: 36,
					fontWeight: 800,
					fontFamily: FONT_FAMILY,
					letterSpacing: 2,
				}}
			>
				世界十大经济体 GDP 变化
				<span
					style={{
						fontSize: 22,
						fontWeight: 400,
						color: "rgba(255,255,255,0.6)",
						marginLeft: 12,
					}}
				>
					（万亿美元）
				</span>
			</div>

			{/* 年份标签 */}
			<div
				style={{
					position: "absolute",
					top: 64,
					right: 50,
					color: "rgba(255,255,255,0.85)",
					fontSize: 32,
					fontWeight: 700,
					fontFamily: FONT_FAMILY,
				}}
			>
				{Math.floor(currentYear)}
			</div>

			{/* 条形图 */}
			{top10.map((country) => {
				const y =
					chartTop + country.rank * (barHeight + BAR_GAP);
				const barWidth = (country.currentGdp / maxGdp) * barMaxWidth;
				const innerHeight = barHeight - 8;

				return (
					<React.Fragment key={country.code}>
						{/* 排名数字 */}
						<div
							style={{
								position: "absolute",
								left: 8,
								top: y,
								height: barHeight,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								color: "rgba(255,255,255,0.3)",
								fontSize: 16,
								fontWeight: 700,
								width: 28,
							}}
						>
							{country.rank + 1}
						</div>

						{/* 国名标签 */}
						<div
							style={{
								position: "absolute",
								left: 38,
								top: y,
								width: LEFT_MARGIN - 50,
								height: barHeight,
								display: "flex",
								alignItems: "center",
								justifyContent: "flex-end",
								paddingRight: 12,
								color: "white",
								fontSize: 20,
								fontWeight: 700,
								fontFamily: FONT_FAMILY,
								whiteSpace: "nowrap",
							}}
						>
							{/* 国旗色块 */}
							<span
								style={{
									display: "inline-block",
									width: 10,
									height: 10,
									borderRadius: 2,
									background: country.color,
									marginRight: 8,
									flexShrink: 0,
								}}
							/>
							{country.nameZh}
						</div>

						{/* 条形 */}
						<div
							style={{
								position: "absolute",
								left: LEFT_MARGIN,
								top: y + (barHeight - innerHeight) / 2,
								width: barWidth,
								height: innerHeight,
								background: `linear-gradient(90deg, ${country.color}99, ${country.color})`,
								borderRadius: 6,
								boxShadow: `0 2px 8px ${country.color}33`,
							}}
						/>

						{/* GDP 数值 */}
						<div
							style={{
								position: "absolute",
								left: LEFT_MARGIN + barWidth + 10,
								top: y,
								height: barHeight,
								display: "flex",
								alignItems: "center",
								color: "rgba(255,255,255,0.9)",
								fontSize: 17,
								fontWeight: 600,
								fontFamily: FONT_FAMILY,
								whiteSpace: "nowrap",
							}}
						>
							{country.currentGdp.toFixed(2)}
						</div>
					</React.Fragment>
				);
			})}

			{/* 底部进度条 */}
			<div
				style={{
					position: "absolute",
					left: progressLeft,
					top: progressTop,
					width: progressWidth,
					height: 3,
					background: "rgba(255,255,255,0.1)",
					borderRadius: 2,
				}}
			>
				<div
					style={{
						width: `${(clampedProgress / totalYears) * 100}%`,
						height: "100%",
						background: "rgba(255,255,255,0.5)",
						borderRadius: 2,
					}}
				/>
				{/* 进度点 */}
				<div
					style={{
						position: "absolute",
						left: `${(clampedProgress / totalYears) * 100}%`,
						top: -3,
						width: 9,
						height: 9,
						borderRadius: "50%",
						background: "white",
						transform: "translateX(-50%)",
					}}
				/>
			</div>

			{/* 年份刻度 */}
			{years.map((year, i) => {
				const x =
					progressLeft + (i / (years.length - 1)) * progressWidth;
				return (
					<div
						key={`year-tick-${year}`}
						style={{
							position: "absolute",
							left: x,
							top: progressTop + 6,
							transform: "translateX(-50%)",
							color: "rgba(255,255,255,0.4)",
							fontSize: 11,
							fontWeight: 500,
							fontFamily: FONT_FAMILY,
						}}
					>
						{year}
					</div>
				);
			})}

			{/* 数据来源 */}
			<div
				style={{
					position: "absolute",
					left: 15,
					bottom: 5,
					color: "rgba(255,255,255,0.2)",
					fontSize: 11,
					fontFamily: FONT_FAMILY,
				}}
			>
				数据来源：世界银行 / IMF
			</div>
		</div>
	);
};
