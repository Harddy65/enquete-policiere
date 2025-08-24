:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_files)).

% --------------------------
% Point d'entrée du serveur
% --------------------------
server :-
    http_server(http_dispatch, [port(8000)]).

% --------------------------
% Définition du handler API
% --------------------------
:- http_handler(root(verdict), handle_verdict, []).
:- http_handler(root(.), http_reply_from_files(web('.'), []), [prefix]).

% --------------------------
% Chemin vers le dossier web
% --------------------------
:- multifile user:file_search_path/2.
user:file_search_path(web, 'C:/enquete_policiere/web').

% --------------------------
% Règles fictives de l'enquête
% --------------------------
:- discontiguous preuve/3.
:- discontiguous alibi/3.

preuve(john, vol, "Empreintes digitales sur la vitre.").
preuve(john, vol, "Caméra de surveillance l’a filmé.").
preuve(bob, escroquerie, "Transactions bancaires suspectes.").

alibi(mary, vol, "Elle était au supermarché avec un ticket de caisse.").
alibi(alice, assassinat, "Elle était à l’étranger.").
alibi(charlie, escroquerie, "Il était au travail avec plusieurs témoins.").

% --------------------------
% Handler Prolog -> JSON
% --------------------------
handle_verdict(Request) :-
    http_parameters(Request, [
        suspect(SuspectAtom, []),
        crime(CrimeAtom, [])
    ]),
    atom_string(Suspect, SuspectAtom),
    atom_string(Crime, CrimeAtom),

    findall(P, preuve(Suspect, Crime, P), Preuves),
    findall(A, alibi(Suspect, Crime, A), Alibis),

    (   Preuves \= []
    ->  Verdict = "Le suspect est coupable.",
        length(Preuves, N),
        Score is min(100, 50 + 10 * N),
        reply_json(_{
            verdict: Verdict,
            score: Score,
            preuves: Preuves
        })
    ;   Alibis \= []
    ->  Verdict = "Le suspect est innocent.",
        length(Alibis, N),
        Score is min(100, 50 + 10 * N),
        reply_json(_{
            verdict: Verdict,
            score: Score,
            alibis: Alibis
        })
    ;   Verdict = "Aucune information disponible.",
        reply_json(_{
            verdict: Verdict,
            score: 0
        })
    ).
