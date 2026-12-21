package com.mathgame.bat

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlin.random.Random

/** An exercise: shown text and whether the displayed result is correct. */
data class Exercise(val text: String, val isTrue: Boolean)

/** Generates exercises scaled by age and level (same logic as the web prototype). */
fun makeExercise(age: Int, level: Int, wantTrue: Boolean): Exercise {
    val ops = when { age <= 6 -> listOf("+"); age <= 8 -> listOf("+", "−"); age <= 10 -> listOf("+", "−", "×"); else -> listOf("+", "−", "×", "÷") }
    val op = ops.random()
    val m = (age * age / 2 + level * 8).coerceAtLeast(6)
    var a = Random.nextInt(2, m); var b = Random.nextInt(2, m)
    val r: Int
    when (op) {
        "−" -> { if (b > a) { val t = a; a = b; b = t }; r = a - b }
        "×" -> { a = Random.nextInt(2, age + level * 2 + 3); b = Random.nextInt(2, age * 7 / 10 + level + 3); r = a * b }
        "÷" -> { b = Random.nextInt(2, age * 7 / 10 + level + 3); r = Random.nextInt(2, age + level * 2 + 3); a = b * r }
        else -> r = a + b
    }
    var shown = r
    if (!wantTrue) do { shown = r + Random.nextInt(-3, 4) } while (shown == r || shown < 0)
    return Exercise("$a $op $b = $shown", wantTrue)
}

class Store(ctx: Context) {
    private val p = ctx.getSharedPreferences("bat", Context.MODE_PRIVATE)
    var coins: Int get() = p.getInt("coins", 0); set(v) = p.edit().putInt("coins", v).apply()
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val store = Store(this)
        setContent { MaterialTheme { App(store) } }
    }
}

@Composable
fun App(store: Store) {
    var screen by remember { mutableStateOf("menu") }
    var age by remember { mutableStateOf("11") }
    var coins by remember { mutableIntStateOf(store.coins) }
    var lastScore by remember { mutableIntStateOf(0) }
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF38BDF8), Color(0xFFA78BFA), Color(0xFFFB7185))))) {
        Text("🪙 $coins", Modifier.align(Alignment.TopStart).padding(16.dp), color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Black)
        when (screen) {
            "menu" -> Column(Modifier.fillMaxSize().padding(24.dp), Arrangement.Center, Alignment.CenterHorizontally) {
                Text("מי תופס את העטלף לפני שהוא עף למעלה?", fontSize = 30.sp, fontWeight = FontWeight.Black, color = Color.White)
                Text("🦇", fontSize = 96.sp)
                OutlinedTextField(age, { age = it.filter(Char::isDigit).take(2) }, label = { Text("גיל") })
                Spacer(Modifier.height(16.dp))
                Button({ screen = "game" }) { Text("Play", fontSize = 26.sp) }
            }
            "game" -> GameScreen(age.toIntOrNull() ?: 8, onCoin = { coins += it; store.coins = coins }) { lastScore = it; screen = "over" }
            else -> Column(Modifier.fillMaxSize(), Arrangement.Center, Alignment.CenterHorizontally) {
                Text("נגמר! ניקוד: $lastScore", fontSize = 30.sp, color = Color.White)
                Button({ screen = "game" }) { Text("שוב") }
                Button({ screen = "menu" }) { Text("🏠 בית") }
            }
        }
    }
}

@Composable
fun GameScreen(age: Int, onCoin: (Int) -> Unit, onEnd: (Int) -> Unit) {
    var level by remember { mutableIntStateOf(1) }
    var score by remember { mutableIntStateOf(0) }
    var lives by remember { mutableIntStateOf(2) }
    var streak by remember { mutableIntStateOf(0) }
    var lastTrue by remember { mutableStateOf(false) }
    var ex by remember { mutableStateOf(makeExercise(age, 1, true)) }
    var pos by remember { mutableFloatStateOf(0f) }
    var msg by remember { mutableStateOf("") }

    fun next() { lastTrue = !lastTrue; ex = makeExercise(age, level, lastTrue); pos = 0f }
    fun fail(m: String) { msg = m; streak = 0; lives--; if (lives <= 0) onEnd(score) else next() }
    fun win(points: Int) {
        score += points; streak++; onCoin(1); msg = "✅"
        if (streak % 5 == 0) { level++; onCoin(5); msg = "שלב $level! 🎉" }
        next()
    }
    fun press() { if (ex.isTrue) win(10 + ((1 - pos) * 10).toInt()) else fail("התרגיל שגוי ❌") }

    // The bat rises; reaching the top ends the exercise.
    LaunchedEffect(ex) {
        val speed = minOf(0.3f + level * 0.03f, 1.0f)
        var last = System.nanoTime()
        while (pos < 1f) {
            delay(16)
            val now = System.nanoTime(); pos += speed * (now - last) / 1e9f; last = now
        }
        if (ex.isTrue) fail("לא לחצת בזמן!") else win(5)
    }

    Column(Modifier.fillMaxSize().padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text("שלב $level | ניקוד $score | " + "❤️".repeat(lives), color = Color.White, fontSize = 20.sp)
        BoxWithConstraints(Modifier.weight(1f).width(80.dp).padding(vertical = 12.dp).background(Color(0x55000000))) {
            Text("🦇", fontSize = 40.sp, modifier = Modifier.align(Alignment.BottomCenter).offset(y = -(maxHeight - 48.dp) * pos))
        }
        Text(ex.text, fontSize = 44.sp, fontWeight = FontWeight.Black, color = Color.White)
        Text(msg, color = Color.White)
        Button({ press() }, Modifier.padding(top = 8.dp)) { Text("נכון!", fontSize = 30.sp) }
    }
}
