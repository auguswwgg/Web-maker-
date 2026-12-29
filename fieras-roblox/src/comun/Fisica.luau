--!strict
-- Coche con cuatro rayos de suspensión. Corre en el aparato de quien maneja (dueño de la red), por eso responde al instante.
local F = {}
export type Coche = { chasis: any, montes: { Vector3 }, r: number, s: number, vel: number, acel: number, agarre: number, x4: boolean, grav: number, giro: number, ruedas: { any }, suelo: number, estable: number, rayo: (Vector3, Vector3) -> any, nivNitro: number, tanque: number, nitro: number, usa: boolean, freno: number, firme: number, aire: number }

function F.nuevo(chasis: any, spec: any, mej: any, grav: number, rayo): Coche
	local s = spec.S * (1 + .11 * (mej.susp or 0))
	local x, z, y = spec.W / 2 - .35, spec.L * .31, -spec.H / 2 + .2
	return {
		chasis = chasis, r = spec.R, s = s, x4 = spec.x4 == true, grav = grav, rayo = rayo, giro = 0, suelo = 0,
		montes = { Vector3.new(-x, y, -z), Vector3.new(x, y, -z), Vector3.new(-x, y, z), Vector3.new(x, y, z) },
		vel = 74 + spec.vel * 9 + (mej.motor or 0) * 6, acel = 34 + spec.acel * 5 + (mej.turbo or 0) * 4.5, agarre = .95 + spec.agarre * .06 + (mej.llantas or 0) * .06, estable = 1, firme = math.min(1, .86 + .012 * ((mej.susp or 0) + (mej.llantas or 0))),
		nivNitro = mej.nitro or 0, tanque = 1.3 + (mej.tanque or 0) * .35, nitro = 1, usa = false, freno = 2.4 + (mej.frenos or 0) * .35, aire = 1 + (mej.aire or 0) * .16,
		ruedas = { {}, {}, {}, {} },
	}
end

local function plano(v: Vector3, n: Vector3): Vector3
	local p = v - n * v:Dot(n)
	return p.Magnitude > 1e-3 and p.Unit or Vector3.zAxis
end

-- e = {gas=-1..1, giro=-1..1, mano=bool, nitro=bool}
function F.paso(c: Coche, e: any, dt: number)
	dt = math.clamp(dt, 1 / 240, 1 / 30)
	local ch = c.chasis
	local cf: CFrame, m: number = ch.CFrame, ch.AssemblyMass
	local up, fw, ri = cf.UpVector, cf.LookVector, cf.RightVector
	local v: Vector3 = ch.AssemblyLinearVelocity
	local av = v:Dot(fw)
	local maxGiro = math.rad(34) / (1 + math.abs(av) * .02)
	c.giro += (e.giro * maxGiro - c.giro) * (1 - math.exp(-dt * 9))
	-- nitro: se gasta al usarlo y se llena solo
	c.usa = c.nivNitro > 0 and e.nitro == true and c.nitro > 0 and (not c.usa and c.nitro > .12 or c.usa)
	c.nitro = math.clamp(c.nitro + (c.usa and -dt / c.tanque or dt * (.09 + .02 * c.tanque)), 0, 1)
	if c.usa and av < c.vel * (1.12 + .015 * c.nivNitro) then ch:ApplyImpulse(fw * m * (34 + 6 * c.nivNitro) * dt) end
	local g, m4 = c.grav, m / 4
	local k = m4 * g / (c.s * .42)
	local d = 2 * .55 * math.sqrt(k * m4)
	local toca = 0
	for i, mt in c.montes do
		local w = c.ruedas[i]
		local o = cf * mt + up * .8
		local largo = c.s + c.r + .8
		local h = c.rayo(o, -up * largo)
		if h and h.Normal:Dot(up) > .25 then
			toca += 1
			local dist = (h.Position - o).Magnitude - .8
			local comp = math.clamp(c.s + c.r - dist, 0, c.s + c.r * .5)
			w.largo = math.max(dist - c.r, -.3)
			w.toca = true
			local vp: Vector3 = ch:GetVelocityAtPosition(h.Position)
			local fz = math.clamp(k * comp - d * vp:Dot(up), 0, m * g * 1.6)
			if comp > c.s then fz += k * (comp - c.s) * 1.5 end
			local dir = fw
			if i <= 2 then dir = CFrame.fromAxisAngle(up, -c.giro):VectorToWorldSpace(fw) end
			dir = plano(dir, h.Normal)
			local lado = dir:Cross(h.Normal)
			local mu = c.agarre * (e.mano and i > 2 and .45 or 1)
			local fl = -vp:Dot(lado) * m4 / dt * .45
			local vlon = vp:Dot(dir)
			local ff = 0
			local trac = c.x4 and .25 or .25
			if e.gas ~= 0 then
				if e.gas * av < -4 then
					ff = math.sign(e.gas) * m4 * c.acel * c.freno
				else
					local tope = e.gas > 0 and c.vel or c.vel * .4
					ff = e.gas * m * c.acel * trac * math.clamp(1.12 - (math.abs(av) / tope) ^ 2, 0, 1)
				end
			else
				ff = -vlon * m4 * .55
			end
			if e.mano and i > 2 then ff = -math.sign(vlon) * m4 * math.min(math.abs(vlon) / dt, c.acel * 1.6) end
			local lim, tot = mu * fz, math.sqrt(fl * fl + ff * ff)
			if tot > lim and tot > 0 then
				fl *= lim / tot
				ff *= lim / tot
			end
			w.patina = tot > lim * 1.25 or e.mano and math.abs(av) > 12
			w.punto = h.Position
			-- la fuerza lateral se aplica cerca del centro de masa para que no se voltee
			local alto = (cf.Position - h.Position):Dot(up)
			ch:ApplyImpulseAtPosition(up * fz * dt, o)
			ch:ApplyImpulseAtPosition((lado * fl + dir * ff) * dt, h.Position + up * alto * c.firme)
		else
			w.largo = c.s
			w.toca = false
			w.patina = false
		end
		w.giro = (w.giro or 0) + av * dt / c.r
	end
	c.suelo = toca
	local iner = m * 14
	local om: Vector3 = ch.AssemblyAngularVelocity
	if toca == 0 then
		-- en el aire se acomoda con el volante y el gas
		local t = up * (-e.giro * 2.2 * c.aire) + ri * (-e.gas * 1.5 * c.aire) - om * 1.1 + up:Cross(Vector3.yAxis) * 1.6
		ch:ApplyAngularImpulse(t * iner * dt)
	else
		ch:ApplyAngularImpulse(-(om - up * om:Dot(up)) * iner * .8 * dt)
		ch:ApplyImpulse(-up * m * math.abs(av) * .12 * dt)
	end
	return av
end
return F
