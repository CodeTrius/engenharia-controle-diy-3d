// CONTROLE DIY / V1 — todas as medidas em mm.
// Projeto inicial: confira pecas, curso dos botoes, placas e ergonomia.
// Modelos OBJ e visualizador usam amostragem numerica; este e o CAD editavel.
// Consulte LEIA-ME.md antes de fabricar.

/* [Exibicao] */
peca = "montagem"; // [montagem,explodido,superior,inferior]
orientar_para_impressao = false;
mostrar_comandos = true;

/* [Carcaca] */
espessura = 2.4;
profundidade = 32;
raio_borda = 3;
folga_rebordo = 0.35;

/* [Aberturas dos comandos] */
diametro_analogico = 24;
diametro_botao = 10.4;
diametro_auxiliar = 6.6;
analogico_x = 27;
analogico_y = -14;
direcional_x = -48;
direcional_y = 22;
direcional_braco = 8.6;
direcional_total = 26.6;

/* [Fixacoes genericas] */
diametro_piloto = 2.2;
diametro_passagem = 2.8;
diametro_cabeca = 5.4;
diametro_coluna = 9.6;
furo_piloto_profundidade = 10;
apoios_placa = true;

/* [Hidden] */
$fn = 80;
H = profundidade / 2;
EPS = 0.05;
parafusos = [[-27,39],[27,39],[-61,-38],[61,-38]];
placa = [[-15,9],[15,9],[-15,32],[15,32]];
botoes = [[48,33],[59,22],[48,11],[37,22]];
assert(espessura >= 2 && espessura <= 3.4, "Espessura prevista: 2 a 3.4 mm");
assert(diametro_analogico >= 18 && diametro_analogico <= 28, "Analogico: 18 a 28 mm");
assert(diametro_botao >= 8 && diametro_botao <= 12.6, "Botao: 8 a 12.6 mm");
assert(profundidade >= 28, "Revise pilares e portas para profundidades menores.");

module retangulo_arredondado(w,h,r) {
    offset(r=r) square([w-2*r,h-2*r],center=true);
}
module contorno() {
    union() {
        translate([0,19]) retangulo_arredondado(154,72,17);
        for(s=[-1,1]) hull() {
            translate([s*51,7]) circle(r=23);
            translate([s*60,-39]) circle(r=23);
        }
    }
}
module externo() {
    minkowski() {
        translate([0,0,-H+raio_borda])
            linear_extrude(height=profundidade-2*raio_borda)
                offset(delta=-raio_borda) contorno();
        sphere(r=raio_borda);
    }
}
module casca() {
    difference() {
        externo();
        translate([0,0,-H+espessura])
            linear_extrude(height=profundidade-2*espessura)
                offset(delta=-espessura) contorno();
    }
}
module anel(inset_externo,inset_interno,z0,z1) {
    translate([0,0,z0]) linear_extrude(height=z1-z0)
        difference() {
            offset(delta=-inset_externo) contorno();
            offset(delta=-inset_interno) contorno();
        }
}
module cilindro_em(p,d,z0,z1) {
    translate([p[0],p[1],z0]) cylinder(d=d,h=z1-z0);
}
module cruz() {
    union() {
        square([direcional_braco,direcional_total],center=true);
        square([direcional_total,direcional_braco],center=true);
    }
}
module furos_face() {
    translate([0,0,9]) linear_extrude(height=H-9+2) {
        for(s=[-1,1]) translate([s*analogico_x,analogico_y]) circle(d=diametro_analogico);
        for(p=botoes) translate(p) circle(d=diametro_botao);
        translate([direcional_x,direcional_y]) cruz();
        for(x=[-10,10]) translate([x,27]) circle(d=diametro_auxiliar);
        translate([0,8]) circle(d=8.4);
    }
}
module porta(x,z,w,h,y0,y1) {
    // Extrusao orientada ao longo de Y.
    translate([x,y1,z]) rotate([90,0,0])
        linear_extrude(height=y1-y0) retangulo_arredondado(w,h,1.2);
}
module portas() {
    porta(0,0,12,7,44,61);
    for(x=[-48,48]) for(z=[-7.5,6.5]) porta(x,z,21,6.6,43,62);
}
module superior() {
    difference() {
        union() {
            intersection() { casca(); translate([-100,-100,0]) cube([200,200,H+1]); }
            for(p=parafusos) cilindro_em(p,diametro_coluna,0,H-espessura+0.3);
        }
        for(p=parafusos) cilindro_em(p,diametro_piloto,-1,furo_piloto_profundidade);
        furos_face();
        portas();
    }
}
module inferior() {
    difference() {
        union() {
            intersection() { casca(); translate([-100,-100,-H-1]) cube([200,200,H+1]); }
            anel(espessura-0.4,espessura+1.65,-1,0);
            anel(espessura+folga_rebordo,espessura+1.65,-0.7,1.6);
            for(p=parafusos) cilindro_em(p,diametro_coluna,-H+espessura-0.3,0);
            if(apoios_placa) for(p=placa) cilindro_em(p,7.6,-H+espessura-0.2,-6);
        }
        for(p=parafusos) {
            cilindro_em(p,diametro_passagem,-H-1,1);
            cilindro_em(p,diametro_cabeca,-H-1,-H+4.5);
        }
        if(apoios_placa) for(p=placa)
            cilindro_em(p,diametro_piloto,-H+espessura+1.4,-5);
        portas();
    }
}
module comandos_referencia() {
    // Apenas ilustracao: nao sao pecas de acionamento para fabricar.
    color("#21343d") for(s=[-1,1]) {
        cilindro_em([s*analogico_x,analogico_y],19,H-1,H+2);
        cilindro_em([s*analogico_x,analogico_y],8,H+1,H+8);
        cilindro_em([s*analogico_x,analogico_y],18,H+7,H+10);
    }
    color("#38bdb0") for(p=botoes) cilindro_em(p,diametro_botao-0.6,H-1,H+3);
    color("#21343d") translate([direcional_x,direcional_y,H-1])
        linear_extrude(height=4) offset(delta=-0.3) cruz();
    color("#21343d") for(x=[-10,10]) cilindro_em([x,27],diametro_auxiliar-0.6,H-1,H+2);
    color("#38bdb0") cilindro_em([0,8],7.8,H-1,H+2);
}
if(peca=="superior") {
    if(orientar_para_impressao) translate([0,0,H]) rotate([180,0,0]) superior();
    else superior();
} else if(peca=="inferior") {
    if(orientar_para_impressao) translate([0,0,H]) inferior();
    else inferior();
} else {
    color("#bdc9ce") inferior();
    translate([0,0,peca=="explodido"?32:0]) {
        color("#e4ecea") superior();
        if(mostrar_comandos) comandos_referencia();
    }
}

