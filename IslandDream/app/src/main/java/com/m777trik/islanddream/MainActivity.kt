package com.m777trik.islanddream

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlin.math.pow

private val sea = Color(0xFFBDEAF0)
private val deep = Color(0xFF123C4A)
private val green = Color(0xFF23856A)
private val gold = Color(0xFFFFC857)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { IslandGame() }
    }
}

@Composable
private fun IslandGame() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("island_save", 0) }
    var coins by remember { mutableDoubleStateOf(prefs.getFloat("coins", 250f).toDouble()) }
    var lifetime by remember { mutableDoubleStateOf(prefs.getFloat("lifetime", 250f).toDouble()) }
    var last by remember { mutableLongStateOf(prefs.getLong("last", System.currentTimeMillis())) }
    var levels by remember { mutableStateOf(prefs.getString("levels", "1,0,0,0")!!.split(",").map { it.toIntOrNull() ?: 0 }.take(4).let { it + List((4 - it.size).coerceAtLeast(0)) { 0 } }) }
    var notice by remember { mutableStateOf("Твой остров только начинает расти!") }
    val names = listOf("Пляжное кафе", "Бунгало", "Аквапарк", "Морской порт")
    val icons = listOf("🥥", "🏡", "🛝", "⛵")
    val baseCosts = listOf(100.0, 450.0, 1800.0, 7500.0)
    val incomes = listOf(2.0, 9.0, 38.0, 150.0)
    val incomePerSecond = levels.indices.sumOf { incomes[it] * levels[it] }
    LaunchedEffect(Unit) {
        val now = System.currentTimeMillis()
        val away = ((now - last).coerceAtLeast(0L) / 1000.0).coerceAtMost(8 * 60 * 60.0)
        val earned = away * incomePerSecond
        if (earned > 0) { coins += earned; lifetime += earned; notice = "Пока тебя не было, остров заработал ${fmt(earned)} монет!" }
        last = now
        while (true) {
            delay(1000)
            coins += incomePerSecond
            lifetime += incomePerSecond
            last = System.currentTimeMillis()
            prefs.edit().putFloat("coins", coins.toFloat()).putFloat("lifetime", lifetime.toFloat()).putLong("last", last).apply()
        }
    }
    MaterialTheme(colorScheme = lightColorScheme(primary = green, secondary = gold, background = sea)) {
        Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF8ED8E2), Color(0xFFE1F4D5)))).padding(16.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column { Text("ОСТРОВ МЕЧТЫ", fontWeight = FontWeight.Black, fontSize = 23.sp, color = deep); Text("Твой маленький рай", color = deep.copy(alpha=.7f)) }
                Surface(shape = RoundedCornerShape(18.dp), color = Color.White.copy(alpha=.8f)) { Text("☀️ День 1", Modifier.padding(12.dp), color = deep, fontWeight = FontWeight.Bold) }
            }
            Spacer(Modifier.height(14.dp))
            Surface(shape = RoundedCornerShape(28.dp), color = Color(0xFF4BBBC0), modifier = Modifier.fillMaxWidth().height(190.dp)) {
                Box {
                    Text("☁️          ☀️", Modifier.align(Alignment.TopCenter).padding(12.dp), fontSize = 24.sp)
                    Text("🌴       🏖️       🌴", Modifier.align(Alignment.Center), fontSize = 36.sp)
                    Text("🌊  🐚  🌊  🐠  🌊", Modifier.align(Alignment.BottomCenter).padding(bottom = 14.dp), fontSize = 25.sp)
                    Text("ТВОЙ ОСТРОВ", Modifier.align(Alignment.BottomEnd).padding(12.dp), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                }
            }
            Spacer(Modifier.height(12.dp))
            Surface(shape = RoundedCornerShape(22.dp), color = Color.White.copy(alpha=.92f), modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp)) {
                    Text("💰  ${fmt(coins)} монет", fontSize = 26.sp, fontWeight = FontWeight.ExtraBold, color = deep)
                    Text("+${fmt(incomePerSecond)} монет / сек", color = green, fontWeight = FontWeight.Bold)
                    Text(notice, color = deep.copy(alpha=.7f), fontSize = 12.sp)
                }
            }
            Spacer(Modifier.height(12.dp))
            Text("РАЗВИВАЙ ОСТРОВ", color = deep, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
            Spacer(Modifier.height(6.dp))
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                items(names.size) { i ->
                    val price = baseCosts[i] * 1.72.pow(levels[i].toDouble())
                    Surface(shape = RoundedCornerShape(18.dp), color = Color.White.copy(alpha=.9f), modifier = Modifier.fillMaxWidth()) {
                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(icons[i], fontSize = 30.sp)
                            Column(Modifier.weight(1f).padding(horizontal=10.dp)) {
                                Text(names[i], color=deep, fontWeight=FontWeight.Bold)
                                Text("Уровень ${levels[i]} • +${fmt(incomes[i])}/сек", color=deep.copy(alpha=.65f), fontSize=12.sp)
                            }
                            Button(onClick = {
                                if (coins >= price) {
                                    coins -= price
                                    levels = levels.toMutableList().also { it[i]++ }
                                    prefs.edit().putString("levels", levels.joinToString(",")).apply()
                                    notice = "${names[i]} улучшено! Доход острова растёт."
                                    prefs.edit().putFloat("coins", coins.toFloat()).apply()
                                } else notice = "Пока не хватает монет. Подожди немного!"
                            }, enabled = coins >= price, contentPadding=PaddingValues(horizontal=12.dp, vertical=8.dp)) {
                                Text("Улучшить\n${fmt(price)}", fontSize=11.sp, lineHeight=13.sp)
                            }
                        }
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            Surface(shape=RoundedCornerShape(18.dp), color=deep) {
                Row(Modifier.fillMaxWidth().padding(12.dp), horizontalArrangement=Arrangement.SpaceAround, verticalAlignment=Alignment.CenterVertically) {
                    Text("🏝️ Остров", color=Color.White, fontWeight=FontWeight.Bold)
                    Text("⭐ Рекорд: ${fmt(lifetime)}", color=gold, fontSize=12.sp)
                }
            }
        }
    }
}
private fun fmt(value: Double): String = when {
    value >= 1_000_000 -> "%.2f млн".format(value / 1_000_000)
    value >= 1_000 -> "%.1f тыс.".format(value / 1_000)
    else -> "%.0f".format(value)
}
